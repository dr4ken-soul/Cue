import { useState } from "react";
import type { Manifest } from "../lib/types";

export function Setup(props: {
  manifest: Manifest | null;
  error: string | null;
  onLoad: (raw: string) => void;
  onReview: () => void;
}) {
  const [raw, setRaw] = useState("");

  return (
    <section aria-labelledby="setup-title" className="surface">
      <h1 id="setup-title">Setup and manifest review</h1>
      <p className="lede">
        Load an explicit route-state manifest. Only exact origins listed in the
        manifest are patrolled. No route is discovered or followed automatically.
      </p>

      <div className="field">
        <label htmlFor="manifest-input">Manifest JSON</label>
        <textarea
          id="manifest-input"
          className="mono textarea"
          rows={14}
          value={raw}
          onChange={(e) => setRaw(e.target.value)}
          placeholder={'{ "schemaVersion": 1, "manifestId": "...", "targetAlias": "...", "origins": ["http://127.0.0.1:5173"], "captureScreenshots": false, "routeStates": [ ... ] }'}
          aria-describedby="manifest-help"
        />
        <p id="manifest-help" className="help">
          Query strings and fragments are rejected. Setup actions are limited to
          navigation and read-only UI actions.
        </p>
      </div>

      {props.error && (
        <p className="error" role="alert">
          {props.error}
        </p>
      )}

      <div className="button-row">
        <button type="button" className="button-primary" onClick={() => props.onLoad(raw)}>
          Validate manifest
        </button>
        <button
          type="button"
          className="button-secondary"
          disabled={!props.manifest}
          onClick={props.onReview}
        >
          Review preflight
        </button>
      </div>

      {props.manifest && (
        <div className="preflight" aria-labelledby="preflight-title">
          <h2 id="preflight-title">Preflight summary</h2>
          <dl className="facts">
            <dt>Target</dt>
            <dd>{props.manifest.targetAlias}</dd>
            <dt>Origins in scope</dt>
            <dd className="mono">{props.manifest.origins.join(", ")}</dd>
            <dt>Route states</dt>
            <dd>{props.manifest.routeStates.length}</dd>
            <dt>Screenshots</dt>
            <dd>{props.manifest.captureScreenshots ? "Enabled in manifest" : "Off"}</dd>
          </dl>
          <p className="help">
            Actions are navigation and read-only only. No authentication, form
            submission, upload, delete or purchase will be performed.
          </p>
        </div>
      )}
    </section>
  );
}
