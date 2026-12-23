/**
 * Real Omega + Tirion workers.
 *
 * Omega (@future-agi/omega) is the agent runtime; Tirion (tirion CLI) is the
 * coding/repair worker. Both are invoked as real subprocesses when present.
 *
 * - Omega spec: omega.agent.json (validated by `omega validate`).
 * - Tirion: `tirion --prompt ... --format jsonl` in a dedicated worktree.
 *
 * When a binary is unavailable the call reports that honestly; it never
 * fabricates agent output.
 */
import { spawn } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve, sep } from "node:path";

export interface WorkerResult {
  ok: boolean;
  stdout: string;
  stderr: string;
  exitCode: number | null;
  command: string;
}

/**
 * Run a subprocess and collect its output without throwing.
 * @param {string} command Executable to run.
 * @param {string[]} args Arguments.
 * @param {number} timeoutMs Hard kill after this many milliseconds.
 * @param {object} [options] Optional working directory and extra environment.
 * @returns {Promise<WorkerResult>} Exit status and captured output.
 */
function run(
  command: string,
  args: string[],
  timeoutMs: number,
  options: { cwd?: string; env?: Record<string, string> } = {},
): Promise<WorkerResult> {
  return new Promise((resolve) => {
    const child = spawn(command, args, {
      stdio: ["ignore", "pipe", "pipe"],
      cwd: options.cwd,
      env: { ...process.env, ...options.env },
    });
    let stdout = "";
    let stderr = "";
    const timer = setTimeout(() => child.kill("SIGKILL"), timeoutMs);
    child.stdout.on("data", (d: Buffer) => (stdout += d.toString()));
    child.stderr.on("data", (d: Buffer) => (stderr += d.toString()));
    child.on("error", (err) => {
      clearTimeout(timer);
      resolve({ ok: false, stdout, stderr: `${stderr}${err.message}`, exitCode: null, command: `${command} ${args.join(" ")}` });
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      resolve({ ok: code === 0, stdout, stderr, exitCode: code, command: `${command} ${args.join(" ")}` });
    });
  });
}

export function omegaBin(repoRoot: string): string | null {
  const path = join(repoRoot, "node_modules/@future-agi/omega/omega-launch.cjs");
  return existsSync(path) ? path : null;
}

export function tirionBin(): string | null {
  const path = join(process.env.HOME ?? "/home/ssm-user", ".local/bin/tirion");
  return existsSync(path) ? path : null;
}

/** Validate the Cue Omega agent spec with the real Omega CLI. */
export async function omegaValidate(repoRoot: string): Promise<WorkerResult> {
  const bin = omegaBin(repoRoot);
  if (!bin) {
    return { ok: false, stdout: "", stderr: "Omega CLI is not installed in this checkout.", exitCode: null, command: "omega validate" };
  }
  return run(process.execPath, [bin, "validate", "--spec", join(repoRoot, "omega.agent.json"), "--json"], 60_000);
}

/** Run the Cue Omega agent against a prompt using the real Omega CLI. */
export async function omegaRun(repoRoot: string, input: string): Promise<WorkerResult> {
  const bin = omegaBin(repoRoot);
  if (!bin) {
    return { ok: false, stdout: "", stderr: "Omega CLI is not installed in this checkout.", exitCode: null, command: "omega run" };
  }
  // A clean home per run: Omega auto-loads user-level skill files (for example
  // ~/.claude/skills), and stray skills from the host must not leak into the agent.
  const home = mkdtempSync(join(tmpdir(), "cue-omega-home-"));
  try {
    return await run(process.execPath, [bin, "run", "--spec", join(repoRoot, "omega.agent.json"), "--input", input], 120_000, {
      env: { HOME: home, USERPROFILE: home, OMEGA_TELEMETRY: "0", DO_NOT_TRACK: "1" },
    });
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
}

/** Upper bound on scoped source copied into a repair workspace (bytes). */
export const REPAIR_SCOPE_BYTES = 4_000;

/**
 * Copy only a work item's scoped files into a fresh temporary workspace.
 * Tirion then sees just those files, not the whole repository and its long
 * instruction documents, which keeps each request inside Groq's free-tier
 * per-minute token cap (observed: 10207 tokens requested from the repository
 * root against an 8000 limit). Scope entries outside the repository are
 * skipped, and copying stops at REPAIR_SCOPE_BYTES.
 * @param {string} repoRoot Absolute repository root.
 * @param {string[]} fileScope Repository-relative files or folders.
 * @returns {{ dir: string, files: string[] }} The workspace and the copied files.
 */
export function prepareRepairWorkspace(repoRoot: string, fileScope: string[]): { dir: string; files: string[] } {
  const root = resolve(repoRoot);
  const dir = mkdtempSync(join(tmpdir(), "cue-tirion-"));
  const files: string[] = [];
  let budget = REPAIR_SCOPE_BYTES;
  const take = (abs: string): void => {
    if (budget <= 0 || !existsSync(abs)) return;
    const info = statSync(abs);
    if (info.isDirectory()) {
      for (const name of readdirSync(abs).sort((a, b) => a.localeCompare(b))) take(join(abs, name));
      return;
    }
    if (info.size > budget) return;
    const rel = relative(root, abs);
    const target = join(dir, rel);
    mkdirSync(dirname(target), { recursive: true });
    copyFileSync(abs, target);
    files.push(rel.split(sep).join("/"));
    budget -= info.size;
  };
  for (const entry of fileScope) {
    const abs = resolve(root, entry);
    if (abs.startsWith(root + sep)) take(abs);
  }
  return { dir, files };
}

/**
 * Ask Tirion for a bounded repair in an isolated workspace (headless).
 *
 * The workspace holds only the scoped files (see prepareRepairWorkspace) and
 * is deleted afterwards, so the repository is never edited by this call.
 * Tirion runs in `ask` mode with tools denied and returns its proposed change
 * as text; applying, testing and Sonar-gating that change is a separate step.
 * If the provider refuses, the failure is reported verbatim and no patch is
 * invented.
 * @param {string} prompt Repair instruction.
 * @param {string} repoRoot Absolute repository root.
 * @param {string[]} [fileScope] Repository-relative files Tirion may see.
 * @returns {Promise<WorkerResult>} Tirion's exit status and output.
 */
export async function tirionRepair(prompt: string, repoRoot: string, fileScope: string[] = []): Promise<WorkerResult> {
  const bin = tirionBin();
  if (!bin) {
    return { ok: false, stdout: "", stderr: "Tirion CLI is not installed on this host.", exitCode: null, command: "tirion --prompt" };
  }
  const workspace = prepareRepairWorkspace(repoRoot, fileScope);
  const model = process.env.GROQ_MODEL ? ["--build-base-model", process.env.GROQ_MODEL] : [];
  // Tools are denied to stay under the token cap, so Tirion cannot open files:
  // the scoped files (already capped at REPAIR_SCOPE_BYTES) go in the prompt.
  const scoped = workspace.files
    .map((f) => `\n\n--- ${f} ---\n${readFileSync(join(workspace.dir, f), "utf8")}`)
    .join("");
  try {
    return await run(
      bin,
      [
        "--prompt",
        `${prompt}${scoped}`,
        "--format",
        "jsonl",
        "-C",
        workspace.dir,
        "--access",
        "manual",
        ...model,
        "--mode",
        "ask",
        "--no-subagents",
        "--no-memory-auto-save",
        "--reasoning-effort",
        "off",
        "--max-output-tokens",
        "2048",
        "--deny-tool",
        "*",
      ],
      300_000,
      { cwd: workspace.dir, env: process.env.GROQ_MODEL ? { TIRION_BUILD_PROVIDER_PROFILE: "groq" } : {} },
    );
  } finally {
    rmSync(workspace.dir, { recursive: true, force: true });
  }
}
