import { useState } from "react";
import type { CueState } from "../lib/state";

export function EvidenceFolio(props: { state: CueState }) {
  const { state } = props;
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const observed = state.rows.filter((r) => r.visit === "Observed").length;
  const gaps = state.rows.filter((r) => r.visit !== "Observed").length;

  async function exportRun(): Promise<void> {
    if (!state.runId) return;
    const destination = window.prompt("Local folder to export into (absolute path):");
    if (!destination) return;
    const res = await fetch(`/api/run/${state.runId}/export`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ destination }),
    });
    const data = (await res.json()) as { exported?: string[]; error?: string };
    setActionMessage(
      data.exported ? `Exported ${data.exported.length} file(s) to ${destination}.` : `Export failed: ${data.error}`,
    );
  }

  async function deleteRun(): Promise<void> {
    if (!state.runId) return;
    const files = await fetch(`/api/run/${state.runId}/files`).then((r) => r.json() as Promise<{ files: string[] }>);
    const confirmed = window.confirm(
      `Delete run ${state.runId}?\n\nThis removes:\n${files.files.join("\n")}\n\nPatch worktrees and branches are NOT removed.`,
    );
    if (!confirmed) return;
    const res = await fetch(`/api/run/${state.runId}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ confirm: true }),
    });
    const data = (await res.json()) as { deleted?: string; error?: string };
    setActionMessage(data.deleted ? `Run ${data.deleted} deleted.` : `Delete failed: ${data.error}`);
  }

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

      <h2>Run actions</h2>
      <div className="button-row">
        <button type="button" className="button-secondary" disabled={!state.runId} onClick={() => void exportRun()}>
          Export run locally
        </button>
        <button type="button" className="button-secondary" disabled={!state.runId} onClick={() => void deleteRun()}>
          Delete this run
        </button>
      </div>
      {actionMessage && (
        <p className="help" role="status">
          {actionMessage}
        </p>
      )}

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
