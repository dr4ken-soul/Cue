import type { Dispatch } from "react";
import { useState } from "react";
import type { Action, CueState, RouteRow } from "../lib/state";
import type { HumanDisposition } from "../lib/types";

const DISPOSITIONS: HumanDisposition[] = [
  "Not reviewed",
  "Confirmed issue",
  "No issue confirmed",
  "Needs follow-up",
  "Cannot determine",
];

export function NightShift(props: {
  state: CueState;
  dispatch: Dispatch<Action>;
  onNotice: (message: string | null) => void;
}) {
  const { state, dispatch } = props;
  const [busy, setBusy] = useState(false);
  const selected = state.rows.find((r) => r.route.id === state.selectedRouteId) ?? null;

  async function startRun(): Promise<void> {
    if (!state.manifest) return;
    setBusy(true);
    props.onNotice(null);
    try {
      const res = await fetch("/api/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ manifest: state.manifest, resume: false }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as {
        runId: string;
        rows: RouteRow[];
        events: CueState["events"];
        lifecycle: CueState["lifecycle"];
      };
      dispatch({ type: "run-started", runId: data.runId, rows: data.rows });
      for (const event of data.events) dispatch({ type: "event", event });
      dispatch({ type: "lifecycle", lifecycle: data.lifecycle });
    } catch (err) {
      props.onNotice(`Run could not start: ${err instanceof Error ? err.message : "unknown error"}`);
    } finally {
      setBusy(false);
    }
  }

  async function stopRun(): Promise<void> {
    if (!state.runId) return;
    dispatch({ type: "lifecycle", lifecycle: "Stopping" });
    await fetch(`/api/run/${state.runId}/stop`, { method: "POST" }).catch(() => undefined);
    dispatch({ type: "lifecycle", lifecycle: "Canceled" });
  }

  async function simulateCrash(): Promise<void> {
    if (!state.runId) return;
    await fetch(`/api/run/${state.runId}/crash`, { method: "POST" }).catch(() => undefined);
    dispatch({ type: "interrupted", reason: "The run was stopped mid-task. A checkpoint was saved." });
  }

  const canStart = Boolean(state.manifest) && !busy && !state.runId;
  const controlsDisabled = !state.runId || busy;

  return (
    <section aria-labelledby="run-title" className="surface">
      <h1 id="run-title">Night Shift</h1>
      <p className="lede">
        A durable Omega workflow: Scout observes route states, Triage scopes
        work, the Verifier/Reporter gates results. Every step is checkpointed.
      </p>

      <div className="button-row">
        <button type="button" className="button-primary" disabled={!canStart} onClick={() => void startRun()}>
          Start run
        </button>
        <button type="button" className="button-secondary" disabled={controlsDisabled} onClick={() => void stopRun()}>
          Stop
        </button>
        <button type="button" className="button-secondary" disabled={controlsDisabled} onClick={() => void simulateCrash()}>
          Pull the plug (mid-task)
        </button>
      </div>

      {state.checkpoint && (
        <p className="mono help">
          Checkpoint saved {state.checkpoint.savedAt}: {state.checkpoint.completed} completed,{" "}
          {state.checkpoint.pending} pending
        </p>
      )}

      <div className="workspace">
        <div className="pane">
          <h2 id="index-title">Route states</h2>
          <table className="route-table" aria-labelledby="index-title">
            <caption className="sr-only">Route states in manifest order</caption>
            <thead>
              <tr>
                <th scope="col">Route/state</th>
                <th scope="col">Visit</th>
                <th scope="col">Review</th>
                <th scope="col">Evidence</th>
              </tr>
            </thead>
            <tbody>
              {state.rows.length === 0 && (
                <tr>
                  <td colSpan={4} className="empty">
                    No run yet. Start one above.
                  </td>
                </tr>
              )}
              {state.rows.map((row) => (
                <tr key={row.route.id} className={row.route.id === state.selectedRouteId ? "row-selected" : undefined}>
                  <td>
                    <button
                      type="button"
                      className="row-select"
                      aria-pressed={row.route.id === state.selectedRouteId}
                      onClick={() => dispatch({ type: "select-route", id: row.route.id })}
                    >
                      {row.route.label}
                    </button>
                  </td>
                  <td>{row.visit}</td>
                  <td>{row.disposition}</td>
                  <td>{row.evidence}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="pane">
          <h2>Inspector</h2>
          {selected ? (
            <>
              <p className="mono">{selected.route.id}</p>
              <dl className="facts">
                <dt>Visit status</dt>
                <dd>{selected.visit}</dd>
                <dt>Human review</dt>
                <dd>{selected.disposition}</dd>
                <dt>Evidence</dt>
                <dd>{selected.evidence}</dd>
              </dl>
              <div className="field">
                <label htmlFor="disposition">Record human disposition</label>
                <select
                  id="disposition"
                  value={selected.disposition}
                  onChange={(e) =>
                    dispatch({
                      type: "disposition",
                      id: selected.route.id,
                      disposition: e.target.value as HumanDisposition,
                    })
                  }
                >
                  {DISPOSITIONS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </>
          ) : (
            <p className="empty">Select a run to review its route states and evidence.</p>
          )}
        </div>

        <div className="pane">
          <h2>Route Trace</h2>
          <ol className="trace">
            {state.events.length === 0 && <li className="empty">No events recorded.</li>}
            {state.events.map((event) => (
              <li key={event.seq} className={`trace-item trace-${event.result}`}>
                <span className="mono">#{event.seq}</span>{" "}
                <span className="trace-actor">{event.actor}</span> {event.summary}
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="button-row">
        <button
          type="button"
          className="button-secondary"
          onClick={() => dispatch({ type: "go", surface: "folio" })}
        >
          Open Evidence Folio
        </button>
      </div>
    </section>
  );
}
