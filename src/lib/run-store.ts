import { appendFileSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";
import type { EvidenceArtifact, TraceEvent } from "../lib/types";

/**
 * Local per-run store. Lives outside the checked-out source tree, in the
 * OS per-user Cue data directory (APP_BLUEPRINT.md section 9).
 */
export function cueDataDir(): string {
  return process.env.CUE_DATA_DIR ?? join(homedir(), ".cue");
}

export function runDir(runId: string): string {
  return join(cueDataDir(), "runs", runId);
}

export function ensureRunDir(runId: string): string {
  const dir = runDir(runId);
  mkdirSync(join(dir, "evidence"), { recursive: true });
  return dir;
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
  const path = join(runDir(runId), "events.jsonl");
  if (!existsSync(path)) return [];
  return readFileSync(path, "utf8")
    .trim()
    .split("\n")
    .filter(Boolean)
    .map((line) => JSON.parse(line) as TraceEvent);
}

export function saveCheckpoint(runId: string, json: string): string {
  const dir = ensureRunDir(runId);
  const path = join(dir, "checkpoint.json");
  const tmp = `${path}.tmp`;
  writeFileSync(tmp, json);
  // Atomic rename: the durable record is either old or new, never half-written.
  renameSync(tmp, path);
  return path;
}

export function loadCheckpointRaw(runId: string): string | null {
  const path = join(runDir(runId), "checkpoint.json");
  return existsSync(path) ? readFileSync(path, "utf8") : null;
}

export function writeMorningReport(runId: string, markdown: string): string {
  const dir = ensureRunDir(runId);
  const path = join(dir, "morning-report.md");
  writeFileSync(path, markdown);
  return path;
}

export function saveEvidence(runId: string, artifact: EvidenceArtifact, content: string): string {
  const dir = ensureRunDir(runId);
  const path = join(dir, "evidence", `${artifact.id}.${artifact.kind === "json" ? "json" : "txt"}`);
  writeFileSync(path, content);
  return path;
}

/** Deleting a run removes its logs, evidence, report and checkpoint after confirmation. */
export function deleteRun(runId: string): void {
  rmSync(runDir(runId), { recursive: true, force: true });
}
