import type { CueState } from "../lib/state";

export function EvidenceFolio(props: { state: CueState }) {
  const { state } = props;
  const observed = state.rows.filter((r) => r.visit === "Observed").length;
  const gaps = state.rows.filter((r) => r.visit !== "Observed").length;

  return (
    <section aria-labelledby="folio-title" className="surface">
      <h1 id="folio-title">Evidence Folio / Morning Report</h1>
      <p className="lede">
        A provenance-led handover, not a scorecard. What ran, what changed, what
        passed or failed, what is still uncertain.
      </p>

      <dl className="facts">
        <dt>Run</dt>
        <dd className="mono">{state.runId ?? "No run"}</dd>
        <dt>Lifecycle</dt>
        <dd>{state.lifecycle}</dd>
        <dt>Manifest revision</dt>
        <dd className="mono">{state.manifest?.manifestId ?? "None loaded"}</dd>
        <dt>Target</dt>
        <dd>{state.manifest?.targetAlias ?? "None"}</dd>
        <dt>Route states observed</dt>
        <dd>
          {observed} of {state.rows.length}
        </dd>
        <dt>Coverage gaps</dt>
        <dd>{gaps}</dd>
        <dt>Human dispositions recorded</dt>
        <dd>{state.rows.filter((r) => r.disposition !== "Not reviewed").length}</dd>
        <dt>Patch candidates</dt>
        <dd>{state.patches.length === 0 ? "None" : state.patches.map((p) => `${p.workItemId}: ${p.state}`).join(", ")}</dd>
      </dl>

      <h2>Route index</h2>
      <ul className="folio-list">
        {state.rows.length === 0 && <li className="empty">No evidence artifact was recorded for this run.</li>}
        {state.rows.map((row) => (
          <li key={row.route.id}>
            <span className="mono">{row.route.id}</span> {row.route.label}: visit{" "}
            {row.visit.toLowerCase()}, review {row.disposition.toLowerCase()}, evidence{" "}
            {row.evidence.toLowerCase()}
          </li>
        ))}
      </ul>

      <h2>Run context (colophon)</h2>
      <p className="help">
        Local-first store under the per-user Cue data directory. Full target URLs
        are never shown; query strings and fragments are never recorded. No
        compliance score is computed. SonarQube code quality is reported
        separately from accessibility observations.
      </p>
    </section>
  );
}
