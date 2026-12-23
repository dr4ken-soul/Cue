import { appendFileSync, copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve, sep } from "node:path";
import { homedir } from "node:os";
import type { EvidenceArtifact, TraceEvent } from "../lib/types";

/**
 * Local per-run store. Lives outside the checked-out source tree, in the
 * OS per-user Cue data directory (APP_BLUEPRINT.md section 9).
 */
export function cueDataDir(): string {
  // An empty value (common in .env templates like CUE_DATA_DIR=) must not
  // resolve to the current working directory. Treat blank as unset.
  const configured = process.env.CUE_DATA_DIR?.trim();
  return configured ? configured : join(homedir(), ".cue");
}

/** Strict run identifier. Run IDs are created by Cue (never typed free-form),
 * so only a narrow safe character set is accepted. This prevents path
 * traversal and filesystem-oracle access through runId user input.
 * Used as the ONLY way to derive a run directory. */
export function assertSafeRunId(runId: string): string {
  if (typeof runId !== "string" || !/^[A-Za-z0-9._-]{1,64}$/.test(runId)) {
    throw new Error(`Invalid run id: ${JSON.stringify(runId)}. Run ids are chosen by Cue, not imported from input.`);
  }
  // Rebuild the id from an explicit sanitizer so no path separator can survive
  // into any filesystem call, even if the checks above are later refactored.
  const safe = String(runId).replace(/[^A-Za-z0-9._-]/g, "").replace(/\.+/g, ".");
  if (safe !== runId || safe === "." || safe === ".." || safe.startsWith(".")) {
    throw new Error(`Invalid run id: ${JSON.stringify(runId)}. Run ids are chosen by Cue, not imported from input.`);
  }
  return safe;
}

/** Strict evidence artifact identifier, used only to build file names inside
 * a run's evidence folder. Rejects separators, dot segments and spaces, so
 * artifact.id can never escape the run directory. */
export function assertSafeArtifactId(id: string): void {
  if (typeof id !== "string" || !/^[A-Za-z0-9._-]{1,128}$/.test(id) || id.includes("..") || id.startsWith(".")) {
    throw new Error(`Invalid evidence artifact id: ${JSON.stringify(id)}. Artifact ids are chosen by Cue.`);
  }
}

/** Root folder that holds every run directory. Absolute and resolved once. */
export function runsRoot(): string {
  return resolve(cueDataDir(), "runs");
}

export function runDir(runId: string): string {
  const safeId = assertSafeRunId(runId);
  const base = runsRoot();
  const dir = resolve(base, safeId);
  if (!dir.startsWith(base + sep)) {
    throw new Error("Run id resolves outside the run store.");
  }
  return dir;
}

/** Resolve a fixed file name inside a run directory, refusing any escape. */
export function runFile(runId: string, name: string): string {
  const dir = runDir(runId);
  const file = resolve(dir, name);
  if (!file.startsWith(dir + sep)) {
    throw new Error("Run file resolves outside the run directory.");
  }
  return file;
}

export function ensureRunDir(runId: string): string {
  const dir = runDir(runId);
  mkdirSync(join(dir, "evidence"), { recursive: true });
  return dir;
}

/** Persist a map of route results so a resumed run keeps its completed rows. */
export function saveRouteResults(runId: string, results: Record<string, unknown>): string {
  ensureRunDir(runId);
  const path = runFile(runId, "results.json");
  writeFileSync(path, JSON.stringify(results, null, 2) + "\n");
  return path;
}

export function loadRouteResults(runId: string): Record<string, unknown> | null {
  const path = runFile(runId, "results.json");
  if (!existsSync(path)) return null;
  return JSON.parse(readFileSync(path, "utf8")) as Record<string, unknown>;
}

/** Append-only event log. Corrections are new events, never rewrites. */
export function appendEvent(runId: string, event: Omit<TraceEvent, "seq">): TraceEvent {
  const dir = ensureRunDir(runId);
  const path = join(dir, "events.jsonl");
  let seq = 1;
  if (existsSync(path)) {
    const lines = readFileSync(path, "utf8").trim().split("\n").filter(Boolean);
    seq = lines.length + 1;
  }
  const full: TraceEvent = { seq, ...event };
  appendFileSync(path, JSON.stringify(full) + "\n");
  return full;
}

export function readEvents(runId: string): TraceEvent[] {
  const path = runFile(runId, "events.jsonl");
  if (!existsSync(path)) return [];
  return readFileSync(path, "utf8")
    .trim()
    .split("\n")
    .filter(Boolean)
    .map((line) => JSON.parse(line) as TraceEvent);
}

export function saveCheckpoint(runId: string, json: string): string {
  ensureRunDir(runId);
  const path = runFile(runId, "checkpoint.json");
  const tmp = `${path}.tmp`;
  writeFileSync(tmp, json);
  // Atomic rename: the durable record is either old or new, never half-written.
  renameSync(tmp, path);
  return path;
}

export function loadCheckpointRaw(runId: string): string | null {
  const path = runFile(runId, "checkpoint.json");
  return existsSync(path) ? readFileSync(path, "utf8") : null;
}

export function writeMorningReport(runId: string, markdown: string): string {
  ensureRunDir(runId);
  const path = runFile(runId, "morning-report.md");
  writeFileSync(path, markdown);
  return path;
}

export function saveEvidence(runId: string, artifact: EvidenceArtifact, content: string): string {
  assertSafeRunId(runId);
  assertSafeArtifactId(artifact.id);
  ensureRunDir(runId);
  const path = runFile(runId, join("evidence", `${artifact.id}.${artifact.kind === "json" ? "json" : "txt"}`));
  writeFileSync(path, content);
  return path;
}

/** Deleting a run removes its logs, evidence, report and checkpoint after confirmation. */
export function deleteRun(runId: string): void {
  rmSync(runDir(runId), { recursive: true, force: true });
}

/** Every file a run owns, relative to its run directory, for export and delete previews. */
export function listRunFiles(runId: string): string[] {
  const dir = runDir(runId);
  if (!existsSync(dir)) return [];
  const out: string[] = [];
  const walk = (current: string, prefix: string): void => {
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
      if (entry.isDirectory()) walk(join(current, entry.name), rel);
      else out.push(rel);
    }
  };
  walk(dir, "");
  return out.sort((a, b) => a.localeCompare(b));
}

/**
 * Explicit local export of a run's report/evidence to a user-chosen folder.
 * Refuses to write into the run directory itself.
 * @param {string} runId Run to export.
 * @param {string} destination User-chosen folder outside the run directory.
 * @returns {string[]} Written paths relative to the destination, "/"-separated.
 */
export function exportRun(runId: string, destination: string): string[] {
  const src = runDir(runId);
  if (!existsSync(src)) throw new Error(`Run ${runId} does not exist.`);
  const dest = resolve(destination);
  if (dest === resolve(src) || dest.startsWith(resolve(src) + sep)) {
    throw new Error("Export destination must be outside the run directory.");
  }
  const written: string[] = [];
  for (const rel of listRunFiles(runId)) {
    const target = join(dest, runId, rel);
    mkdirSync(dirname(target), { recursive: true });
    copyFileSync(join(src, rel), target);
    // Report paths use "/" on every platform, matching listRunFiles().
    written.push(`${runId}/${rel}`);
  }
  return written;
}
