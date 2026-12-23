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
import { existsSync } from "node:fs";
import { join } from "node:path";

export interface WorkerResult {
  ok: boolean;
  stdout: string;
  stderr: string;
  exitCode: number | null;
  command: string;
}

function run(command: string, args: string[], timeoutMs: number): Promise<WorkerResult> {
  return new Promise((resolve) => {
    const child = spawn(command, args, { stdio: ["ignore", "pipe", "pipe"] });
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
  return run(process.execPath, [bin, "run", "--spec", join(repoRoot, "omega.agent.json"), "--input", input], 120_000);
}

/**
 * Ask Tirion for a bounded repair in an isolated worktree (headless).
 *
 * Groq's free tier caps tokens per minute, and Tirion's tool catalogue pushes
 * a request over that cap (observed: 8451 requested against an 8000 limit).
 * The call therefore runs in `ask` mode with tools denied and a small output
 * budget so the request fits. If the provider still refuses, the failure is
 * reported verbatim and no patch is invented.
 */
export async function tirionRepair(prompt: string, cwd: string): Promise<WorkerResult> {
  const bin = tirionBin();
  if (!bin) {
    return { ok: false, stdout: "", stderr: "Tirion CLI is not installed on this host.", exitCode: null, command: "tirion --prompt" };
  }
  const providerArgs = process.env.GROQ_MODEL ? ["--build-provider-profile", "groq", "--build-base-model", process.env.GROQ_MODEL] : [];
  return run(
    bin,
    [
      "--prompt",
      prompt,
      "--format",
      "jsonl",
      "-C",
      cwd,
      "--access",
      "manual",
      ...providerArgs,
      "--mode",
      "ask",
      "--no-subagents",
      "--no-memory-auto-save",
      "--reasoning-effort",
      "off",
      "--max-output-tokens",
      "128",
      "--deny-tool",
      "*",
    ],
    300_000,
  );
}
