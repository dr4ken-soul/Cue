/**
 * Omega durable workflow.
 * Three role-scoped agents with explicit handoffs:
 *   Scout (read-only observations) -> Triage (bounded work items) -> Verifier/Reporter (gate + report).
 * The workflow persists a checkpoint after every route state so a restart
 * resumes at the next unfinished step and never repeats completed work.
 */
import type { Renderer } from "../patrol/render.ts";
import { manifestHash } from "../lib/manifest.ts";
import { patrolRoute, type PatrolResult } from "../patrol/patrol.ts";
import { interpretTriage, type ProviderConfig, type TriageNote } from "../lib/provider.ts";
import type { RouteRow } from "../lib/state";
import type { Checkpoint, Manifest, SonarIssue, TraceEvent, WorkItem } from "../lib/types.ts";

export interface OmegaRun {
  runId: string;
  manifest: Manifest;
  manifestHash: string;
  completedRouteIds: string[];
  pendingRouteIds: string[];
  workItems: WorkItem[];
  events: Omit<TraceEvent, "seq">[];
  triageNotes: Map<string, TriageNote>;
  sonarIssues: SonarIssue[];
  /** Shared headless browser for rendered patrols; null or absent means raw HTTP. */
  renderer?: Renderer | null;
  /** Latest rendered main heading per route state, to detect states that collapse into one. */
  headings?: Map<string, string>;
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
    triageNotes: new Map(),
    sonarIssues: [],
  };
}

/**
 * Rebuild a run from a validated checkpoint. Completed routes stay completed
 * and are never re-enqueued; pending routes are resumed in manifest order.
 * Events are not replayed (the durable log on disk is the record).
 */
export function resumeRun(manifest: Manifest, checkpoint: Checkpoint): OmegaRun {
  const known = new Set(manifest.routeStates.map((r) => r.id));
  for (const id of checkpoint.completedRouteIds) {
    if (!known.has(id)) {
      throw new Error(`Checkpoint refers to route ${id} which is not in this manifest.`);
    }
  }
  const completed = [...checkpoint.completedRouteIds];
  const pending = manifest.routeStates.map((r) => r.id).filter((id) => !completed.includes(id));
  return {
    runId: checkpoint.runId,
    manifest,
    manifestHash: manifestHash(manifest),
    completedRouteIds: completed,
    pendingRouteIds: pending,
    workItems: [],
    events: [],
    triageNotes: new Map(),
    sonarIssues: [],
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

/**
 * Route-state check: a manifest route that renders the same main heading as a
 * different route probably is not reaching its own state (for example a
 * single-page app that ignores the URL path).
 * @param {OmegaRun} run Current run; keeps the latest heading per route.
 * @param {PatrolResult} result The route's patrol result, extended in place.
 * @returns {void}
 */
export function addDistinctStateCheck(run: OmegaRun, result: PatrolResult): void {
  if (result.visit !== "Observed" || !result.mainHeading) return;
  run.headings ??= new Map();
  run.headings.set(result.routeId, result.mainHeading);
  const twin = [...run.headings].find(([id, h]) => id !== result.routeId && h === result.mainHeading);
  result.observations.push(
    twin
      ? { check: "distinct-state", result: "fail", detail: `Renders the same main heading as ${twin[0]} ("${result.mainHeading}"), so this URL may not select its own state.` }
      : { check: "distinct-state", result: "pass", detail: `Main heading: "${result.mainHeading}".` },
  );
}

/** Scout: read-only patrol of one route state. */
export async function scoutStep(run: OmegaRun, routeId: string, fetchImpl?: typeof fetch): Promise<PatrolResult> {
  const route = run.manifest.routeStates.find((r) => r.id === routeId);
  if (!route) throw new Error(`Unknown route state ${routeId}`);
  event(run, "scout", `Patrolling ${route.label}.`, "info", routeId);
  const result = await patrolRoute(run.manifest, route, { fetchImpl, renderer: run.renderer });
  addDistinctStateCheck(run, result);
  event(
    run,
    "scout",
    `Visit ${result.visit.toLowerCase()} for ${route.label}${result.reason ? ` (${result.reason})` : ""}.`,
    result.visit === "Observed" ? "ok" : "error",
    routeId,
  );
  return result;
}

const LOCAL_PROVIDER: ProviderConfig = { provider: "none", model: "none", apiKey: null };

/** Triage: turn failed observations into bounded work items, never invent fixes. */
export async function triageStep(
  run: OmegaRun,
  result: PatrolResult,
  config?: ProviderConfig,
  fetchImpl: typeof fetch = fetch,
): Promise<WorkItem[]> {
  const providerConfig = config ?? LOCAL_PROVIDER;
  const failed = result.observations.filter((o) => o.result === "fail");
  const note = await interpretTriage(
    {
      routeLabel: run.manifest.routeStates.find((r) => r.id === result.routeId)?.label ?? result.routeId,
      checks: failed.map((o) => o.check),
      details: failed.map((o) => o.detail),
    },
    providerConfig,
    fetchImpl,
  );
  run.triageNotes.set(result.routeId, note);
  event(
    run,
    "triage",
    `Triage note (${note.source === "model" ? `model ${note.model}` : "local"}): ${note.note}`,
    "info",
    result.routeId,
  );

  if (failed.length === 0) {
    event(run, "triage", `No actionable issue for ${result.routeId}.`, "info", result.routeId);
    return [];
  }
  const item: WorkItem = {
    id: `task-${result.routeId}-${run.workItems.length + 1}`,
    sourceObservationIds: failed.map((o) => `${result.routeId}:${o.check}`),
    sourceSonarKeys: [],
    // Route-state selection lives in the app shell; page-level checks in the HTML shell.
    fileScope: failed.some((o) => o.check === "distinct-state") ? ["src/App.tsx"] : ["index.html"],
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

/**
 * Scout's approved SonarQube intake: read-only issue list from the public
 * project when credentials are configured. Each issue keeps its key, rule,
 * file, line and severity exactly as Sonar reports them.
 */
export async function sonarIntake(
  run: OmegaRun,
  env: Record<string, string | undefined>,
  fetchImpl: typeof fetch = fetch,
): Promise<SonarIssue[]> {
  const token = env.SONAR_TOKEN?.trim();
  const project = env.SONAR_PROJECT_KEY?.trim();
  const org = env.SONAR_ORG?.trim();
  if (!token || !project) {
    event(run, "scout", "Sonar intake skipped: SONAR_TOKEN or SONAR_PROJECT_KEY is not configured.", "info");
    return [];
  }
  const url = `https://sonarcloud.io/api/issues/search?componentKeys=${encodeURIComponent(project)}${org ? `&organization=${encodeURIComponent(org)}` : ""}&resolved=false&ps=50`;
  try {
    const res = await fetchImpl(url, { headers: { Authorization: `Bearer ${token}` } });
    if (!res.ok) {
      event(run, "scout", `Sonar intake failed: HTTP ${res.status}. No issues imported.`, "error");
      return [];
    }
    const data = (await res.json()) as {
      issues?: Array<{ key: string; rule: string; component: string; line?: number; severity?: string; message?: string }>;
    };
    const issues: SonarIssue[] = (data.issues ?? []).map((i) => ({
      key: i.key,
      rule: i.rule,
      component: i.component,
      line: i.line ?? null,
      severity: i.severity ?? "UNKNOWN",
      message: i.message ?? "",
    }));
    run.sonarIssues = issues;
    event(run, "scout", `Sonar intake: ${issues.length} open issue(s) imported read-only from ${project}.`, "ok");
    return issues;
  } catch {
    event(run, "scout", "Sonar intake failed: project unreachable. No issues imported.", "error");
    return [];
  }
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
