import type {
  EvidenceArtifact,
  HumanDisposition,
  Manifest,
  PatchCandidate,
  RouteStateRecord,
  RunLifecycle,
  RouteVisitState,
  TraceEvent,
} from "../lib/types";

/** One row per manifest route state, all dimensions separate. */
export interface RouteRow {
  route: RouteStateRecord;
  visit: RouteVisitState;
  disposition: HumanDisposition;
  evidence: EvidenceArtifact["status"];
}

export interface CueState {
  surface: "welcome" | "setup" | "nightshift" | "patch" | "folio" | "recovery";
  manifest: Manifest | null;
  manifestError: string | null;
  runId: string | null;
  lifecycle: RunLifecycle;
  rows: RouteRow[];
  selectedRouteId: string | null;
  events: TraceEvent[];
  patches: PatchCandidate[];
  checkpoint: { completed: number; pending: number; savedAt: string } | null;
  recoveryReason: string | null;
}

export const initialState: CueState = {
  surface: "welcome",
  manifest: null,
  manifestError: null,
  runId: null,
  lifecycle: "Draft",
  rows: [],
  selectedRouteId: null,
  events: [],
  patches: [],
  checkpoint: null,
  recoveryReason: null,
};

export type Action =
  | { type: "go"; surface: CueState["surface"] }
  | { type: "manifest-loaded"; manifest: Manifest }
  | { type: "manifest-invalid"; error: string }
  | { type: "run-started"; runId: string; rows: RouteRow[] }
  | { type: "lifecycle"; lifecycle: RunLifecycle }
  | { type: "select-route"; id: string }
  | { type: "event"; event: TraceEvent }
  | { type: "route-updated"; id: string; visit?: RouteVisitState; evidence?: EvidenceArtifact["status"] }
  | { type: "disposition"; id: string; disposition: HumanDisposition }
  | { type: "checkpoint"; completed: number; pending: number; savedAt: string }
  | { type: "patch"; patch: PatchCandidate }
  | { type: "interrupted"; reason: string };

export function reducer(state: CueState, action: Action): CueState {
  switch (action.type) {
    case "go":
      return { ...state, surface: action.surface };
    case "manifest-loaded":
      return {
        ...state,
        manifest: action.manifest,
        manifestError: null,
        surface: "nightshift",
      };
    case "manifest-invalid":
      return { ...state, manifestError: action.error };
    case "run-started":
      return {
        ...state,
        runId: action.runId,
        rows: action.rows,
        lifecycle: "Running",
        events: [],
        patches: [],
        recoveryReason: null,
        selectedRouteId: action.rows[0]?.route.id ?? null,
      };
    case "lifecycle":
      return { ...state, lifecycle: action.lifecycle };
    case "select-route":
      return { ...state, selectedRouteId: action.id };
    case "event":
      return { ...state, events: [...state.events, action.event] };
    case "route-updated":
      return {
        ...state,
        rows: state.rows.map((row) =>
          row.route.id === action.id
            ? {
                ...row,
                visit: action.visit ?? row.visit,
                evidence: action.evidence ?? row.evidence,
              }
            : row,
        ),
      };
    case "disposition":
      return {
        ...state,
        rows: state.rows.map((row) =>
          row.route.id === action.id ? { ...row, disposition: action.disposition } : row,
        ),
      };
    case "checkpoint":
      return { ...state, checkpoint: action };
    case "patch":
      return { ...state, patches: [...state.patches, action.patch] };
    case "interrupted":
      return {
        ...state,
        lifecycle: "Interrupted",
        recoveryReason: action.reason,
        surface: "recovery",
      };
    default:
      return state;
  }
}

/** The run status is distinct from any accessibility result. */
export function runStatusText(state: CueState): string {
  if (!state.runId) return "No run selected";
  return `${state.lifecycle}: ${state.rows.filter((r) => r.visit === "Observed").length} of ${state.rows.length} route states observed`;
}
