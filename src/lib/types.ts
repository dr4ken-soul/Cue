/**
 * Cue shared domain types.
 * Source of truth: APP_BLUEPRINT.md section 7 (planning schema) and FRONTEND_SPEC.md section 9.
 * Every status dimension stays separate: run, route visit, human disposition,
 * evidence availability and patch candidate are never collapsed into one chip.
 */

export const MANIFEST_SCHEMA_VERSION = 1 as const;

export type Origin = `${"http" | "https"}://${string}`;

export interface RouteStateRecord {
  /** Stable, unique, human-independent ID. Never reused across revisions. */
  id: string;
  /** User-provided label. Shown by default instead of the path. */
  label: string;
  /** Route-relative path. Query strings and fragments are not permitted. */
  path: string;
  /**
   * Constrained setup actions. Only navigation and read-only UI actions.
   * No form submission, auth, upload, delete, purchase or external origin.
   */
  setupActions?: SetupAction[];
}

export type SetupAction =
  | { kind: "navigate"; path: string }
  | { kind: "open-disclosure"; selector: string }
  | { kind: "focus"; selector: string };

export interface Manifest {
  schemaVersion: typeof MANIFEST_SCHEMA_VERSION;
  manifestId: string;
  targetAlias: string;
  /** Exact origin allowlist: scheme + host + port. No wildcards. */
  origins: string[];
  /** Screenshots are off unless explicitly enabled here. */
  captureScreenshots: boolean;
  routeStates: RouteStateRecord[];
}

export type RunLifecycle =
  | "Draft"
  | "Ready"
  | "Running"
  | "Stopping"
  | "Complete"
  | "Complete with gaps"
  | "Canceled"
  | "Interrupted"
  | "Failed";

export type RouteVisitState =
  | "Pending"
  | "In progress"
  | "Observed"
  | "Blocked"
  | "Error"
  | "Unavailable"
  | "Skipped";

export type HumanDisposition =
  | "Not reviewed"
  | "Confirmed issue"
  | "No issue confirmed"
  | "Needs follow-up"
  | "Cannot determine";

export type EvidenceAvailability =
  | "Not captured"
  | "Available"
  | "Missing"
  | "Redacted"
  | "Capture failed";

export type PatchState =
  | "Queued"
  | "Assigned to Tirion"
  | "Changes returned"
  | "Tests running"
  | "Sonar running"
  | "Unverified"
  | "Failed"
  | "Verified candidate"
  | "Rejected"
  | "User-approved promotion";

export interface Observation {
  routeStateId: string;
  /** Deterministic check name, e.g. "document-title", "lang-attribute". */
  check: string;
  /** Where the result came from: deterministic rule, agent, or human. */
  source: "rule" | "agent" | "human";
  result: "pass" | "fail" | "inconclusive";
  detail: string;
  /** Never the raw DOM. Only redacted summaries. */
  recordedAt: string;
  evidenceRefs: string[];
  uncertainty?: string;
}

export interface EvidenceArtifact {
  id: string;
  runId: string;
  routeStateId: string;
  kind: "json" | "text" | "screenshot";
  status: EvidenceAvailability;
  path?: string;
  note?: string;
}

export interface TraceEvent {
  seq: number;
  at: string;
  actor: "scout" | "triage" | "verifier" | "reporter" | "tirion" | "human" | "system";
  routeStateId?: string;
  taskId?: string;
  summary: string;
  result: "ok" | "error" | "info";
  checkpointRef?: string;
}

export interface SonarIssue {
  key: string;
  rule: string;
  component: string;
  line: number | null;
  severity: string;
  message: string;
}

export interface WorkItem {
  id: string;
  sourceObservationIds: string[];
  sourceSonarKeys: string[];
  fileScope: string[];
  assignedAgent: "scout" | "triage" | "verifier" | "tirion";
  status: "queued" | "assigned" | "changes-returned" | "tests-running" | "sonar-running" | "unverified" | "failed" | "verified" | "rejected";
  attempts: number;
}

export interface PatchCandidate {
  workItemId: string;
  branch: string;
  diffHash: string;
  changedFiles: string[];
  testsStatus: "not-run" | "running" | "passed" | "failed";
  sonarStatus: "not-run" | "running" | "passed" | "failed";
  state: PatchState;
}

export interface Checkpoint {
  runId: string;
  manifestHash: string;
  targetAlias: string;
  completedRouteIds: string[];
  pendingRouteIds: string[];
  activeTaskId: string | null;
  attemptCount: number;
  schemaVersion: number;
  runtimeVersion: string;
  savedAt: string;
}

export interface RunRecord {
  runId: string;
  manifestId: string;
  manifestHash: string;
  targetAlias: string;
  lifecycle: RunLifecycle;
  startedAt: string;
  endedAt?: string;
  os: string;
  appVersion: string;
  runtimeVersion: string;
}
