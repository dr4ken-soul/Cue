import type { Dispatch } from "react";
import type { Action, CueState } from "../lib/state";

export function RecoveryReview(props: {
  state: CueState;
  dispatch: Dispatch<Action>;
}) {
  const { state, dispatch } = props;
  return (
    <section aria-labelledby="recovery-title" className="surface">
      <h1 id="recovery-title">Recovery Review</h1>
      <p className="lede">
        The run stopped before its manifest was fully traversed. Nothing resumes
        automatically. Choose what happens next.
      </p>

      <dl className="facts">
        <dt>Run</dt>
        <dd className="mono">{state.runId ?? "Unknown"}</dd>
        <dt>Reason</dt>
        <dd>{state.recoveryReason ?? "Interrupted"}</dd>
        <dt>Checkpoint</dt>
        <dd>
          {state.checkpoint
            ? `${state.checkpoint.completed} completed, ${state.checkpoint.pending} pending, saved ${state.checkpoint.savedAt}`
            : "No checkpoint recorded"}
        </dd>
        <dt>Manifest revision</dt>
        <dd className="mono">{state.manifest?.manifestId ?? "Unknown"}</dd>
      </dl>

      <div className="button-row">
        <button type="button" className="button-secondary" onClick={() => dispatch({ type: "go", surface: "folio" })}>
          Inspect evidence
        </button>
        <button type="button" className="button-primary" onClick={() => dispatch({ type: "go", surface: "nightshift" })}>
          Resume
        </button>
        <button type="button" className="button-secondary" onClick={() => dispatch({ type: "go", surface: "welcome" })}>
          Leave unchanged
        </button>
      </div>
    </section>
  );
}
