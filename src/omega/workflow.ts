/**
 * Omega durable workflow.
 * Three role-scoped agents with explicit handoffs:
 *   Scout (read-only observations) -> Triage (bounded work items) -> Verifier/Reporter (gate + report).
 * The workflow persists a checkpoint after every route state so a restart
 * resumes at the next unfinished step and never repeats completed work.
 */
import { manifestHash } from "../lib/manifest.ts";
import { patrolRoute, type PatrolResult } from "../patrol/patrol.ts";
import type { RouteRow } from "../lib/state.ts";
import type { Manifest, TraceEvent, WorkItem } from "../lib/types.ts";

export interface OmegaRun {
  runId: string;
  manifest: Manifest;
  manifestHash: string;
  completedRouteIds: string[];
  pendingRouteIds: string[];
  workItems: WorkItem[];
  events: Omit<TraceEvent, "seq">[];
}

export function newRunId(): string {
  const now = new Date();
  const stamp = now.toISOString().replace(/[-:T.Z]/g, "").slice(0, 14);
  const rand = Math.random().toString(16).slice(2, 6);
  return `run-${stamp}-${rand}`;
}

export function createRun(manifest: Manifest, runId = newRunId()): OmegaRun {
  return {
    runId,
    manifest,
    manifestHash: manifestHash(manifest),
    completedRouteIds: [],
    pendingRouteIds: manifest.routeStates.map((r) => r.id),
    workItems: [],
    events: [],
  };
}

function event(run: OmegaRun, actor: TraceEvent["actor"], summary: string, result: TraceEvent["result"] = "info", routeStateId?: string): void {
  run.events.push({
    at: new Date().toISOString(),
    actor,
    summary,
    result,
    routeStateId,
  });
}

/** Scout: read-only patrol of one route state. */
export async function scoutStep(run: OmegaRun, routeId: string, fetchImpl?: typeof fetch): Promise<PatrolResult> {
  const route = run.manifest.routeStates.find((r) => r.id === routeId);
  if (!route) throw new Error(`Unknown route state ${routeId}`);
  event(run, "scout", `Patrolling ${route.label}.`, "info", routeId);
  const result = await patrolRoute(run.manifest, route, { fetchImpl });
  event(
    run,
    "scout",
    `Visit ${result.visit.toLowerCase()} for ${route.label}${result.reason ? ` (${result.reason})` : ""}.`,
    result.visit === "Observed" ? "ok" : "error",
    routeId,
  );
  return result;
}

/** Triage: turn failed observations into bounded work items, never invent fixes. */
export function triageStep(run: OmegaRun, result: PatrolResult): WorkItem[] {
  const failed = result.observations.filter((o) => o.result === "fail");
  if (failed.length === 0) {
    event(run, "triage", `No actionable issue for ${result.routeId}.`, "info", result.routeId);
    return [];
  }
  const item: WorkItem = {
    id: `task-${result.routeId}-${run.workItems.length + 1}`,
    sourceObservationIds: failed.map((o) => `${result.routeId}:${o.check}`),
    sourceSonarKeys: [],
    fileScope: ["src/"],
    assignedAgent: "tirion",
    status: "queued",
    attempts: 0,
  };
  run.workItems.push(item);
  event(
    run,
    "triage",
    `Queued bounded task ${item.id} with ${failed.length} evidence link(s).`,
    "ok",
    result.routeId,
  );
  return [item];
}

/** Verifier/Reporter: record durable completion for one route state. */
export function verifierStep(run: OmegaRun, routeId: string): void {
  run.pendingRouteIds = run.pendingRouteIds.filter((id) => id !== routeId);
  if (!run.completedRouteIds.includes(routeId)) run.completedRouteIds.push(routeId);
  event(run, "verifier", `Checkpoint: ${routeId} completed durably.`, "ok", routeId);
}

export function toRows(run: OmegaRun, results: Map<string, PatrolResult>): RouteRow[] {
  return run.manifest.routeStates.map((route) => {
    const result = results.get(route.id);
    return {
      route,
      visit: result?.visit ?? "Pending",
      disposition: "Not reviewed" as const,
      evidence: result ? (result.observations.length > 0 ? "Available" : "Missing") : "Not captured",
    } satisfies RouteRow;
  });
}
