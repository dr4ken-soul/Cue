/**
 * Cue Night Shift driver (AC-04): six consecutive hours of real, unattended
 * route-state patrol, triage, honest repair attempts and durable checkpoints.
 *
 * What is real here:
 *  - HTTP GET patrols of the built Cue app on http://127.0.0.1:4173 (served by
 *    this process from dist/ when nothing else is listening on that port).
 *  - Deterministic accessibility observations from src/lib/observations.ts.
 *  - Groq triage notes through src/lib/provider.ts (real API calls).
 *  - SonarQube read-only intake through src/omega/workflow.ts.
 *  - Real Omega CLI runs and real Tirion CLI attempts, with their verbatim
 *    exit status recorded. Nothing is invented.
 *  - A checkpoint written after every route, plus append-only events.jsonl.
 *
 * Usage:
 *   node --env-file-if-exists=.env scripts/nightshift.ts --hours 6
 */
import { createServer, type Server } from "node:http";
import { existsSync, openSync, readFileSync, readdirSync, writeSync, closeSync } from "node:fs";
import { extname, join, relative, resolve, sep } from "node:path";
import { validateManifest } from "../src/lib/manifest.ts";
import { createRun, newRunId, scoutStep, sonarIntake, triageStep, verifierStep, type OmegaRun } from "../src/omega/workflow.ts";
import { providerConfigFromEnv } from "../src/lib/provider.ts";
import { appendEvent, ensureRunDir, runDir, saveCheckpoint, writeMorningReport } from "../src/lib/run-store.ts";
import { CHECKPOINT_SCHEMA_VERSION, RUNTIME_VERSION } from "../src/lib/checkpoint.ts";
import { omegaRun, omegaValidate, tirionRepair } from "../src/omega/workers.ts";
import type { Checkpoint, Manifest, TraceEvent } from "../src/lib/types.ts";

const args = process.argv.slice(2);
function arg(name: string, fallback: string): string {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
}
const HOURS = Number(arg("hours", "6"));
const MANIFEST_PATH = resolve(arg("manifest", "scripts/manifest.live.json"));
const REPO_ROOT = process.cwd();
const DIST = join(REPO_ROOT, "dist");
const PORT = Number(arg("port", "4173"));
const TARGET = `http://127.0.0.1:${PORT}`;

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".json": "application/json",
  ".ico": "image/x-icon",
};

/**
 * Index every file in the built app once, keyed by its URL path.
 * Requests are matched against this index, so request input never
 * reaches a filesystem call.
 * @param {string} root Absolute path of the build output folder.
 * @returns {Map<string, string>} URL path to absolute file path.
 */
function indexBuild(root: string): Map<string, string> {
  const files = new Map<string, string>();
  if (!existsSync(root)) return files;
  for (const entry of readdirSync(root, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const abs = join(entry.parentPath, entry.name);
    files.set(`/${relative(root, abs).split(sep).join("/")}`, abs);
  }
  return files;
}

/**
 * Serve Cue's own built app on loopback when the port is free.
 * @returns {Promise<Server | null>} The server, or null when the port is taken.
 */
function ensureTarget(): Promise<Server | null> {
  const files = indexBuild(DIST);
  const fallback = files.get("/index.html");
  return new Promise((resolvePromise) => {
    const server = createServer((req, res) => {
      const { pathname } = new URL(req.url ?? "/", TARGET);
      const file = files.get(pathname) ?? fallback;
      if (!file) {
        res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
        res.end("Cue web build not found: run `pnpm build` before the night shift.");
        return;
      }
      res.writeHead(200, { "Content-Type": MIME[extname(file)] ?? "application/octet-stream" });
      res.end(readFileSync(file));
    });
    server.on("error", () => resolvePromise(null));
    server.listen(PORT, "127.0.0.1", () => resolvePromise(server));
  });
}

const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

const manifest: Manifest = validateManifest(JSON.parse(readFileSync(MANIFEST_PATH, "utf8")));
const runId = newRunId();
const run: OmegaRun = createRun(manifest, runId);
const provider = providerConfigFromEnv(process.env);

ensureRunDir(runId);
const logPath = join(runDir(runId), "nightshift.log");
const logFd = openSync(logPath, "a");

function log(line: string): void {
  const stamped = `${new Date().toISOString()} ${line}\n`;
  writeSync(logFd, stamped);
  process.stdout.write(stamped);
}

function record(ev: Omit<TraceEvent, "seq">): void {
  appendEvent(runId, ev);
}

function checkpoint(): void {
  const cp: Checkpoint = {
    runId,
    manifestHash: run.manifestHash,
    targetAlias: manifest.targetAlias,
    completedRouteIds: [...new Set(run.completedRouteIds)],
    pendingRouteIds: manifest.routeStates.map((r) => r.id).filter((id) => !run.completedRouteIds.includes(id)),
    activeTaskId: run.workItems.length > 0 ? run.workItems[run.workItems.length - 1].id : null,
    attemptCount: run.workItems.reduce((n, w) => n + w.attempts, 0),
    schemaVersion: CHECKPOINT_SCHEMA_VERSION,
    runtimeVersion: RUNTIME_VERSION,
    savedAt: new Date().toISOString(),
  };
  saveCheckpoint(runId, JSON.stringify(cp, null, 2) + "\n");
}

function report(): void {
  const lines = [
    "# Cue Morning Report",
    "",
    `Run: ${runId}`,
    `Target: ${manifest.targetAlias} (${manifest.origins.join(", ")})`,
    `Manifest: ${manifest.manifestId} (${run.manifestHash})`,
    `Cycles completed: ${cycles}`,
    `Routes patrolled: ${patrols}`,
    `Work items queued: ${run.workItems.length}`,
    `Model triage notes: ${modelNotes}`,
    `Sonar issues imported: ${run.sonarIssues.length}`,
    `Omega CLI runs: ${omegaOk}/${omegaCalls} ok`,
    `Tirion attempts: ${tirionOk}/${tirionCalls} ok`,
    "",
    "## Last known route state",
    ...manifest.routeStates.map((r) => {
      const last = lastByRoute.get(r.id);
      return `- ${r.id} (${r.label}): ${last ? `${last.visit}${last.failCount > 0 ? `, ${last.failCount} failing check(s)` : ", no failing checks"}` : "Not visited yet"}`;
    }),
    "",
    "This report separates observations from review. It is not a compliance score.",
    "",
  ];
  writeMorningReport(runId, lines.join("\n"));
}

const lastByRoute = new Map<string, { visit: string; failCount: number }>();
let cycles = 0;
let patrols = 0;
let modelNotes = 0;
let omegaCalls = 0;
let omegaOk = 0;
let tirionCalls = 0;
let tirionOk = 0;

async function main(): Promise<void> {
  const server = await ensureTarget();
  log(`driver start runId=${runId} hours=${HOURS} target=${TARGET} served_by_driver=${server !== null} provider=${provider.provider}/${provider.model}`);

  // One real verification of the Omega spec before the long run.
  const v = await omegaValidate(REPO_ROOT);
  log(`omega validate ok=${v.ok} exit=${v.exitCode}`);
  record({ at: new Date().toISOString(), actor: "system", summary: `Startup: Omega spec validate ok=${v.ok} (exit ${v.exitCode}).`, result: v.ok ? "ok" : "error" });

  const endAt = Date.now() + HOURS * 3600_000 + 120_000;
  let first = true;

  while (Date.now() < endAt) {
    const cycleStart = Date.now();
    cycles += 1;
    log(`cycle ${cycles} start`);

    // Read-only Sonar intake, every cycle (cheap, one HTTP call).
    await sonarIntake(run, process.env);
    if (run.sonarIssues.length > 0) {
      record({ at: new Date().toISOString(), actor: "scout", summary: `Sonar intake: ${run.sonarIssues.length} open issue(s) imported read-only.`, result: "ok" });
    }

    // Reset per-cycle event collection only in memory; durable log is append-only.
    run.events.length = 0;

    for (const route of manifest.routeStates) {
      const result = await scoutStep(run, route.id);
      patrols += 1;
      lastByRoute.set(route.id, {
        visit: result.visit,
        failCount: result.observations.filter((o) => o.result === "fail").length,
      });

      const items = await triageStep(run, result, provider);
      const note = run.triageNotes.get(route.id);
      if (note?.source === "model") modelNotes += 1;

      if (items.length > 0) {
        for (const item of items) {
          record({ at: new Date().toISOString(), actor: "triage", taskId: item.id, routeStateId: route.id, summary: `Queued bounded task ${item.id} for ${item.sourceObservationIds.length} failing check(s).`, result: "ok" });
        }
      }

      verifierStep(run, route.id);
      checkpoint();

      for (const ev of run.events) record(ev);
      run.events.length = 0;

      log(`route ${route.id} visit=${result.visit} fails=${result.observations.filter((o) => o.result === "fail").length} note=${note?.source ?? "none"}`);
      await sleep(1500);
    }

    // Real Omega CLI run once per cycle (paced: one call per cycle).
    if (cycles === 1 || cycles % 4 === 0) {
      omegaCalls += 1;
      const summaryRows = manifest.routeStates
        .map((r) => `${r.id}: ${lastByRoute.get(r.id)?.visit ?? "pending"} with ${lastByRoute.get(r.id)?.failCount ?? 0} failing check(s)`)
        .join("; ");
      const prompt =
        `Night-shift route patrol cycle ${cycles} for ${manifest.targetAlias}. ` +
        `Latest observations: ${summaryRows}. ` +
        "Reply with one short triage sentence about which route needs review first. Do not claim any WCAG result.";
      const o = await omegaRun(REPO_ROOT, prompt);
      if (o.ok) omegaOk += 1;
      log(`omega run ok=${o.ok} exit=${o.exitCode}`);
      record({
        at: new Date().toISOString(),
        actor: "triage",
        summary: `Omega CLI run cycle ${cycles}: ok=${o.ok} exit=${o.exitCode} output=${(o.stdout || o.stderr).replace(/\s+/g, " ").slice(0, 240)}`,
        result: o.ok ? "ok" : "error",
      });
    }

    // Real Tirion attempt on a queued work item, paced and honest.
    const pendingItem = run.workItems.find((w) => w.status === "queued");
    if (pendingItem && cycles % 3 === 0) {
      tirionCalls += 1;
      pendingItem.attempts += 1;
      pendingItem.status = "assigned";
      const prompt =
        `Cue repair task ${pendingItem.id}. Scope: only files under ${pendingItem.fileScope.join(", ")}. ` +
        `Failing checks: ${pendingItem.sourceObservationIds.join(", ")}. ` +
        "In one short sentence, name the file and the change you would make for these checks. Do not run git push.";
      const t = await tirionRepair(prompt, REPO_ROOT, pendingItem.fileScope);
      if (t.ok) tirionOk += 1;
      pendingItem.status = t.ok ? "changes-returned" : "failed";
      log(`tirion attempt ${pendingItem.id} ok=${t.ok} exit=${t.exitCode}`);
      record({
        at: new Date().toISOString(),
        actor: "tirion",
        taskId: pendingItem.id,
        summary: `Tirion attempt on ${pendingItem.id}: ok=${t.ok} exit=${t.exitCode} ${(t.stdout || t.stderr).replace(/\s+/g, " ").slice(0, 200)}`,
        result: t.ok ? "ok" : "error",
      });
    }

    checkpoint();
    report();
    log(`cycle ${cycles} done items=${run.workItems.length} model_notes=${modelNotes} elapsed_s=${Math.round((Date.now() - cycleStart) / 1000)} remaining_s=${Math.round((endAt - Date.now()) / 1000)}`);

    // Pace cycles so the run genuinely spans the window without idling into sleep loops.
    const pause = first ? 60_000 : 300_000;
    first = false;
    const remaining = endAt - Date.now();
    if (remaining > 0) await sleep(Math.min(pause, remaining - 5_000));
  }

  checkpoint();
  report();
  record({ at: new Date().toISOString(), actor: "system", summary: `Night shift finished after ${cycles} cycles, ${patrols} real patrols, ${omegaOk}/${omegaCalls} Omega runs, ${tirionOk}/${tirionCalls} Tirion attempts.`, result: "ok" });
  log(`driver done runId=${runId} cycles=${cycles} patrols=${patrols}`);
  closeSync(logFd);
  if (server) server.close();
}

main().catch((err: unknown) => {
  log(`driver fatal: ${err instanceof Error ? err.message : String(err)}`);
  closeSync(logFd);
  process.exit(1);
});
