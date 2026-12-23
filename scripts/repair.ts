/**
 * Cue repair loop: Omega finds a problem, Tirion writes the change, and
 * nothing is promoted until review, tests and the SonarQube gate pass.
 *
 *   1. Scout patrols every manifest route on the rendered build; Triage turns
 *      failing checks into a bounded, file-scoped work item.
 *   2. The work item is handed to Tirion (scoped workspace, no tools, Groq).
 *   3. Review policy: the change may only touch the item's file scope and may
 *      not hide content to satisfy a check.
 *   4. The candidate is applied in a separate git worktree on a local branch
 *      and must pass typecheck, lint, the test suite, the build and a rendered
 *      re-patrol in which the failing check now passes with no new failures.
 *   5. Only then is it committed on the candidate branch, marked
 *      "awaiting review" and left for a human to promote.
 *
 * Promotion (`--promote <evidenceDir>`) cherry-picks the reviewed candidate,
 * pushes it to main, waits for SonarQube Cloud to analyse that exact commit
 * and records the gate. A failing gate reverts the commit and pushes the revert.
 *
 * Usage:
 *   node --env-file-if-exists=.env scripts/repair.ts
 *   node --env-file-if-exists=.env scripts/repair.ts --promote evidence/repair/<task> --reviewer "<name>"
 *
 * Behind an HTTPS proxy, run with NODE_USE_ENV_PROXY=1 (Node 22.21+) so fetch uses it.
 */
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, isAbsolute, join, resolve } from "node:path";
import { validateManifest } from "../src/lib/manifest.ts";
import { createRun, scoutStep, triageStep, type OmegaRun } from "../src/omega/workflow.ts";
import { tirionRepair } from "../src/omega/workers.ts";
import { createRenderer } from "../src/patrol/render.ts";
import { serveBuild } from "../src/patrol/static-server.ts";
import type { PatrolResult } from "../src/patrol/patrol.ts";
import type { WorkItem } from "../src/lib/types.ts";

const args = process.argv.slice(2);

/**
 * Read a --name value from the command line.
 * @param {string} name Flag name without dashes.
 * @param {string} fallback Value when the flag is absent.
 * @returns {string} The flag value.
 */
function arg(name: string, fallback: string): string {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
}

const REPO_ROOT = process.cwd();
const MANIFEST = validateManifest(JSON.parse(readFileSync(resolve(arg("manifest", "scripts/manifest.live.json")), "utf8")));
const MAX_ATTEMPTS = 3;
/** Markers of content hidden from users or assistive technology; a candidate may not add them. */
const HIDING = ["display:none", "visibility:hidden", "aria-hidden", "sr-only", "visually-hidden", "clip:rect"];

/**
 * Whether a changed line hides content: a hiding style or class, or a bare
 * `hidden` attribute inside markup. Case and spacing are ignored.
 * @param {string} line Added source line.
 * @returns {boolean} True when the line adds hidden content.
 */
export function hidesContent(line: string): boolean {
  const lower = line.toLowerCase();
  const squeezed = lower.split(/\s+/).join("");
  if (HIDING.some((m) => squeezed.includes(m))) return true;
  return lower.includes("<") && !lower.includes("overflow") && lower.split(/[\s<>/="'{}]+/).includes("hidden");
}

/**
 * Find a program on PATH once and use its absolute path from then on, so the
 * loop never relies on a PATH lookup when it runs git or pnpm.
 * @param {string} name Program name.
 * @returns {string} Absolute path of the program.
 */
function resolveTool(name: string): string {
  for (const dir of (process.env.PATH ?? "").split(delimiter)) {
    const candidate = join(dir, name);
    if (dir && isAbsolute(dir) && existsSync(candidate)) return candidate;
  }
  throw new Error(`${name} was not found on PATH.`);
}

const GIT = resolveTool("git");
const PNPM = resolveTool("pnpm");

interface PatrolSnapshot {
  routeId: string;
  visit: string;
  source?: string;
  mainHeading?: string;
  failing: string[];
}

/**
 * Print and keep one line of the loop's own log.
 * @param {string[]} logLines Log buffer.
 * @param {string} line Message.
 * @returns {void}
 */
function note(logLines: string[], line: string): void {
  const stamped = `${new Date().toISOString()} ${line}`;
  logLines.push(stamped);
  console.log(stamped);
}

/**
 * Patrol every manifest route on a built app with the rendered patrol.
 * @param {string} dist Build folder to serve.
 * @param {number} port Loopback port for this build.
 * @returns {Promise<{ run: OmegaRun; results: PatrolResult[] }>} The run and one result per route.
 */
async function patrolBuild(dist: string, port: number): Promise<{ run: OmegaRun; results: PatrolResult[] }> {
  const server = await serveBuild(dist, port);
  if (!server) throw new Error(`Port ${port} is busy.`);
  const manifest = { ...MANIFEST, origins: [`http://127.0.0.1:${port}`] };
  const run = createRun(manifest);
  run.renderer = await createRenderer();
  if (!run.renderer) throw new Error("The rendered patrol needs Chromium (Playwright) and it could not start.");
  try {
    const results: PatrolResult[] = [];
    for (const route of manifest.routeStates) results.push(await scoutStep(run, route.id));
    return { run, results };
  } finally {
    await run.renderer.close();
    server.close();
  }
}

/**
 * Reduce patrol results to what the evidence needs.
 * @param {PatrolResult[]} results Patrol results.
 * @returns {PatrolSnapshot[]} One line per route.
 */
function snapshot(results: PatrolResult[]): PatrolSnapshot[] {
  return results.map((r) => ({
    routeId: r.routeId,
    visit: r.visit,
    source: r.source,
    mainHeading: r.mainHeading,
    failing: r.observations.filter((o) => o.result === "fail").map((o) => `${o.check}: ${o.detail}`),
  }));
}

/**
 * Build the bounded repair prompt from the work item and its evidence.
 * @param {WorkItem} item Work item chosen by Triage.
 * @param {PatrolSnapshot[]} before Patrol evidence.
 * @returns {string} Prompt text (the scoped files are appended by tirionRepair).
 */
function buildPrompt(item: WorkItem, before: PatrolSnapshot[]): string {
  const evidence = before
    .filter((b) => b.failing.length > 0)
    .map((b) => `- ${MANIFEST.routeStates.find((r) => r.id === b.routeId)?.path}: ${b.failing.join("; ")}`)
    .join("\n");
  const routes = MANIFEST.routeStates.map((r) => `- ${r.path} (${r.label})`).join("\n");
  return [
    `Bounded repair task ${item.id} from Cue's route-state accessibility patrol.`,
    "Failing checks observed on the rendered pages:",
    evidence,
    "Approved route states in the manifest (path and the screen it must show):",
    routes,
    `Fix the cause in ${item.fileScope.join(", ")} only. Each URL path must open its own screen on first load, in-app navigation must update the URL with history.pushState, and the browser back button (popstate) must restore the matching screen. Map "/" to the default first screen and unknown paths to it too.`,
    "Keep every existing behaviour, import and export. Do not hide content, add hidden headings or change tests.",
    "You have no tools in this session: do not call any tool or function. The current file is included below.",
    `Reply with the complete new ${item.fileScope[0]} in one \`\`\`tsx code block and nothing else.`,
  ].join("\n");
}

/**
 * Join Tirion's streamed text and pull out the single code block it returned.
 * @param {string} jsonl Tirion's --format jsonl output.
 * @returns {string | null} The file content, or null when no block came back.
 */
function extractFile(jsonl: string): string | null {
  let text = "";
  for (const line of jsonl.split("\n")) {
    if (!line.trim()) continue;
    try {
      const ev = JSON.parse(line) as { type?: string; data?: unknown };
      if (ev.type === "text_delta" && typeof ev.data === "string") text += ev.data;
    } catch {
      // Non-JSON lines are ignored.
    }
  }
  const m = /```(?:tsx|typescript|ts)?\n([\s\S]*?)```/.exec(text);
  return m ? m[1] : null;
}

/**
 * Run a command and keep its exit code and the tail of its output.
 * @param {string} cwd Working directory.
 * @param {string} cmd Program.
 * @param {string[]} cmdArgs Arguments.
 * @returns {{ ok: boolean; code: number | null; tail: string }} Result.
 */
function gate(cwd: string, cmd: string, cmdArgs: string[]): { ok: boolean; code: number | null; tail: string } {
  const r = spawnSync(cmd, cmdArgs, { cwd, encoding: "utf8", timeout: 600_000, env: { ...process.env, CI: "1" } });
  const out = `${r.stdout ?? ""}${r.stderr ?? ""}`.split("\n").filter((l) => l.trim()).slice(-12).join("\n");
  return { ok: r.status === 0, code: r.status, tail: out };
}

/**
 * Remove identifiers that are not needed as evidence from Tirion's stream.
 * @param {string} s Raw stream.
 * @returns {string} Stream with provider organisation ids masked.
 */
function redact(s: string): string {
  return s.replace(/org_[A-Za-z0-9]+/g, "org_[redacted]");
}

/**
 * Patrol, hand the work item to Tirion and gate the candidate.
 * @returns {Promise<void>}
 */
async function repair(): Promise<void> {
  const log: string[] = [];
  const startedAt = new Date().toISOString();
  const head = execFileSync(GIT, ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
  note(log, `repair loop start base=${head.slice(0, 7)}`);

  // 1. Omega Scout + Triage on the current build.
  const baseBuild = gate(REPO_ROOT, PNPM, ["build"]);
  if (!baseBuild.ok) throw new Error(`Base build failed:\n${baseBuild.tail}`);
  const { run, results } = await patrolBuild(join(REPO_ROOT, "dist"), 4180);
  const before = snapshot(results);
  for (const b of before) note(log, `scout ${b.routeId} heading="${b.mainHeading ?? ""}" failing=${b.failing.length}`);
  const items: WorkItem[] = [];
  for (const r of results) items.push(...(await triageStep(run, r)));
  const item = items.find((i) => i.fileScope.includes("src/App.tsx")) ?? items[0];
  if (!item) {
    note(log, "triage: no failing checks, nothing to repair");
    return;
  }
  const targetChecks = [...new Set(item.sourceObservationIds.map((id) => id.split(":")[1]))];
  note(log, `triage: ${items.length} work item(s); handing ${item.id} (${targetChecks.join(", ")}) scope=${item.fileScope.join(",")} to Tirion`);

  const dir = resolve(arg("out", join("evidence", "repair", item.id)));
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "patrol-before.json"), JSON.stringify(before, null, 2) + "\n");
  const prompt = buildPrompt(item, before);
  writeFileSync(join(dir, "prompt.txt"), prompt + "\n");

  // 2-4. Tirion attempt, review policy, isolated candidate gates.
  let feedback = "";
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    note(log, `tirion attempt ${attempt}/${MAX_ATTEMPTS}${feedback ? " (with the previous attempt's gate failure)" : ""}`);
    const attemptPrompt = feedback ? `${prompt}\n\nYour previous attempt was rejected:\n${feedback}\nFix that and reply with the whole file again.` : prompt;
    if (feedback) writeFileSync(join(dir, `prompt-attempt-${attempt}.txt`), attemptPrompt + "\n");
    const t = await tirionRepair(attemptPrompt, REPO_ROOT, item.fileScope);
    writeFileSync(join(dir, `tirion-attempt-${attempt}.jsonl`), redact(t.stdout));
    note(log, `tirion exit=${t.exitCode} ok=${t.ok}${t.ok ? "" : ` stderr=${t.stderr.split("\n").find((l) => l.startsWith("error")) ?? ""}`}`);
    const file = t.ok ? extractFile(t.stdout) : null;
    if (!file) {
      note(log, "no file came back; attempt rejected");
      feedback = "No code block came back. Reply with the complete file in one ```tsx block.";
      continue;
    }

    const scopePath = item.fileScope[0];
    const original = readFileSync(join(REPO_ROOT, scopePath), "utf8");
    const added = file.split("\n").filter((l) => !original.includes(l));
    const hiding = added.filter((l) => hidesContent(l));
    if (hiding.length > 0) {
      note(log, `review policy: rejected, adds hiding markup: ${hiding[0].trim()}`);
      feedback = `Review policy: the change hides content (${hiding[0].trim()}). Fix the cause instead.`;
      continue;
    }
    note(log, `review policy: only ${scopePath} changes; no hidden content added`);

    const wt = mkdtempSync(join(tmpdir(), "cue-candidate-"));
    rmSync(wt, { recursive: true, force: true });
    const branch = `cue/candidate-${item.id}-${Date.now()}`;
    execFileSync(GIT, ["worktree", "add", "-q", "-b", branch, wt, head]);
    try {
      writeFileSync(join(wt, scopePath), file);
      symlinkSync(join(REPO_ROOT, "node_modules"), join(wt, "node_modules"), "dir");
      const diff = execFileSync(GIT, ["diff", "--", scopePath], { cwd: wt, encoding: "utf8" });
      writeFileSync(join(dir, "candidate.diff"), diff);
      note(log, `candidate applied in worktree on local branch ${branch} (+${diff.split("\n").filter((l) => l.startsWith("+") && !l.startsWith("+++")).length} lines)`);

      const gates: Record<string, { ok: boolean; code: number | null; tail: string }> = {};
      for (const [name, cmd] of [["typecheck", ["typecheck"]], ["lint", ["lint"]], ["test", ["test"]], ["build", ["build"]]] as const) {
        gates[name] = gate(wt, PNPM, [...cmd]);
        note(log, `gate ${name}: ${gates[name].ok ? "pass" : `FAIL (exit ${gates[name].code})`}`);
        if (!gates[name].ok) break;
      }
      writeFileSync(join(dir, `gates-attempt-${attempt}.json`), JSON.stringify(gates, null, 2) + "\n");
      const failedGate = Object.entries(gates).find(([, g]) => !g.ok);
      if (failedGate) {
        feedback = `pnpm ${failedGate[0]} failed:\n${failedGate[1].tail.split("\n").filter((l) => !/warning|trace-warnings|ELIFECYCLE|^>/i.test(l)).join("\n")}`;
        continue;
      }

      const after = snapshot((await patrolBuild(join(wt, "dist"), 4181)).results);
      writeFileSync(join(dir, "patrol-after.json"), JSON.stringify(after, null, 2) + "\n");
      for (const a of after) note(log, `re-patrol ${a.routeId} heading="${a.mainHeading ?? ""}" failing=${a.failing.length}`);
      const stillFailing = after.filter((a) => a.failing.some((f) => targetChecks.some((c) => f.startsWith(`${c}:`))));
      const newFailures = after.filter((a) => a.failing.length > (before.find((b) => b.routeId === a.routeId)?.failing.length ?? 0));
      if (stillFailing.length > 0 || newFailures.length > 0) {
        note(log, `re-patrol: rejected (${stillFailing.length} route(s) still failing, ${newFailures.length} with new failures)`);
        feedback = `The rendered re-patrol still fails: ${[...stillFailing, ...newFailures].map((a) => `${a.routeId}: ${a.failing.join("; ")}`).join(" | ")}`;
        continue;
      }
      note(log, `re-patrol: ${targetChecks.join(", ")} passes on every route, no new failures`);

      execFileSync(GIT, ["add", scopePath], { cwd: wt });
      execFileSync(GIT, ["commit", "-q", "-m", `fix(${item.id}): each route path opens its own screen\n\nCandidate written by Tirion through Cue's Omega repair loop.\nGates passed: review policy, typecheck, lint, tests, build, rendered re-patrol.\nEvidence: ${join("evidence", "repair", item.id)}`], { cwd: wt });
      const sha = execFileSync(GIT, ["rev-parse", "HEAD"], { cwd: wt, encoding: "utf8" }).trim();
      note(log, `candidate committed ${sha.slice(0, 7)} on ${branch}; status awaiting human review, then the Sonar gate on promotion`);
      writeFileSync(
        join(dir, "result.json"),
        JSON.stringify({ task: item.id, checks: targetChecks, fileScope: item.fileScope, base: head, branch, candidate: sha, attempt, startedAt, status: "awaiting-review", sonar: null }, null, 2) + "\n",
      );
      return;
    } finally {
      writeFileSync(join(dir, "repair.log"), log.join("\n") + "\n");
      execFileSync(GIT, ["worktree", "remove", "--force", wt]);
    }
  }
  writeFileSync(join(dir, "result.json"), JSON.stringify({ task: item.id, status: "no-candidate-passed", startedAt }, null, 2) + "\n");
  writeFileSync(join(dir, "repair.log"), log.join("\n") + "\n");
  process.exitCode = 1;
}

/**
 * Wait for SonarQube Cloud to analyse a commit on main and return its gate.
 * @param {string} sha Commit that must have been analysed.
 * @returns {Promise<{ gate: string; analysedAt: string }>} Gate status for that commit.
 */
async function sonarGateFor(sha: string): Promise<{ gate: string; analysedAt: string }> {
  const key = process.env.SONAR_PROJECT_KEY ?? "dr4ken-soul_Cue";
  const headers = { Authorization: `Bearer ${process.env.SONAR_TOKEN ?? ""}` };
  const end = Date.now() + 20 * 60_000;
  while (Date.now() < end) {
    const res = await fetch(`https://sonarcloud.io/api/project_branches/list?project=${encodeURIComponent(key)}`, { headers, signal: AbortSignal.timeout(30_000) }).catch(() => null);
    if (!res?.ok) {
      await new Promise((r) => setTimeout(r, 20_000));
      continue;
    }
    const body = (await res.json()) as { branches?: Array<{ isMain: boolean; analysisDate: string; commit?: { sha: string }; status?: { qualityGateStatus: string } }> };
    const main = body.branches?.find((b) => b.isMain);
    if (main?.commit?.sha === sha && main.status) return { gate: main.status.qualityGateStatus, analysedAt: main.analysisDate };
    await new Promise((r) => setTimeout(r, 20_000));
  }
  throw new Error(`SonarQube Cloud did not analyse ${sha.slice(0, 7)} within 20 minutes.`);
}

/**
 * Promote a reviewed candidate: cherry-pick, push, Sonar gate, revert on failure.
 * @param {string} dir Evidence folder written by the repair loop.
 * @returns {Promise<void>}
 */
async function promote(dir: string): Promise<void> {
  const reviewer = arg("reviewer", "");
  if (!reviewer) throw new Error("Promotion needs --reviewer: a human must review the candidate first.");
  const resultPath = join(dir, "result.json");
  const result = JSON.parse(readFileSync(resultPath, "utf8")) as Record<string, unknown>;
  if (result.status !== "awaiting-review") throw new Error(`Candidate status is ${String(result.status)}, not awaiting-review.`);
  const log = existsSync(join(dir, "repair.log")) ? readFileSync(join(dir, "repair.log"), "utf8").trimEnd().split("\n") : [];
  note(log, `review: approved by ${reviewer}`);
  // --sha resumes a promotion whose commit is already on main (for example after a network failure while waiting).
  let sha = arg("sha", "");
  if (!sha) {
    execFileSync(GIT, ["cherry-pick", String(result.candidate)]);
    sha = execFileSync(GIT, ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
    execFileSync(GIT, ["push", "-q", "origin", "HEAD:main"]);
    note(log, `promoted ${sha.slice(0, 7)} to main; waiting for SonarQube Cloud to analyse this commit`);
  } else {
    note(log, `resuming the Sonar gate wait for ${sha.slice(0, 7)}, already on main`);
  }
  const sonar = await sonarGateFor(sha);
  note(log, `sonar gate on ${sha.slice(0, 7)}: ${sonar.gate} (analysed ${sonar.analysedAt})`);
  if (sonar.gate !== "OK") {
    execFileSync(GIT, ["revert", "--no-edit", sha]);
    execFileSync(GIT, ["push", "-q", "origin", "HEAD:main"]);
    note(log, "sonar gate failed: candidate reverted on main");
  }
  Object.assign(result, { status: sonar.gate === "OK" ? "verified" : "reverted", reviewer, promoted: sha, sonar });
  writeFileSync(resultPath, JSON.stringify(result, null, 2) + "\n");
  writeFileSync(join(dir, "repair.log"), log.join("\n") + "\n");
}

const promoteDir = arg("promote", "");
(promoteDir ? promote(resolve(promoteDir)) : repair()).catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});
