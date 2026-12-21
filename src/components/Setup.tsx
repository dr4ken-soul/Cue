import { useEffect, useState } from "react";
import type { Manifest } from "../lib/types";

interface WorkersStatus {
  omega: { installed: boolean; path?: string };
  tirion: { installed: boolean; path?: string };
  provider: "groq" | "none";
}

interface ProviderStatus {
  provider: string;
  model: string;
  keyPresent: boolean;
  live: boolean;
  detail: string;
}

interface SonarStatus {
  configured: boolean;
  tokenValid?: boolean;
  gate?: string;
  project?: string;
  detail?: string;
}

export function Setup(props: {
  manifest: Manifest | null;
  error: string | null;
  onLoad: (raw: string) => void;
  onReview: () => void;
}) {
  const [raw, setRaw] = useState("");
  const [workers, setWorkers] = useState<WorkersStatus | null>(null);
  const [provider, setProvider] = useState<ProviderStatus | null>(null);
  const [sonar, setSonar] = useState<SonarStatus | null>(null);
  const [checkNote, setCheckNote] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/workers")
      .then((r) => (r.ok ? (r.json() as Promise<WorkersStatus>) : null))
      .then((data) => {
        if (!cancelled) setWorkers(data);
      })
      .catch(() => undefined);
    fetch("/api/workers/provider")
      .then((r) => (r.ok ? (r.json() as Promise<ProviderStatus>) : null))
      .then((data) => {
        if (!cancelled) setProvider(data);
      })
      .catch(() => undefined);
    fetch("/api/sonar-status")
      .then((r) => (r.ok ? (r.json() as Promise<SonarStatus>) : null))
      .then((data) => {
        if (!cancelled) setSonar(data);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  async function validateWithOmega(): Promise<void> {
    setCheckNote("Validating omega.agent.json with the real Omega CLI...");
    try {
      const res = await fetch("/api/workers/omega/validate", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
      const data = (await res.json()) as { ok?: boolean; stderr?: string };
      setCheckNote(data.ok ? "Omega CLI validated omega.agent.json: ok." : `Omega validation failed: ${data.stderr ?? "unknown error"}`);
    } catch {
      setCheckNote("Omega CLI is not reachable from this session.");
    }
  }

  return (
    <section aria-labelledby="setup-title" className="surface">
      <h1 id="setup-title">Setup and manifest review</h1>
      <p className="lede">
        Load an explicit route-state manifest. Only exact origins listed in the
        manifest are patrolled. No route is discovered or followed automatically.
      </p>

      <div className="pane" aria-labelledby="workers-title">
        <h2 id="workers-title">Local workers (this host)</h2>
        {workers ? (
          <dl className="facts">
            <dt>Omega runtime</dt>
            <dd>{workers.omega.installed ? "Installed (@future-agi/omega)" : "Not installed"}</dd>
            <dt>Tirion CLI</dt>
            <dd>{workers.tirion.installed ? "Installed (tirion)" : "Not installed"}</dd>
            <dt>Model provider</dt>
            <dd>{workers.provider === "groq" ? "Groq (key present)" : "Not configured, local triage only"}</dd>
            <dt>Provider check</dt>
            <dd>{provider ? provider.detail : "Checking..."}</dd>
            <dt>SonarQube gate</dt>
            <dd>
              {sonar
                ? sonar.configured
                  ? `${sonar.tokenValid === true ? "Token valid" : "Token rejected"}, gate ${sonar.gate ?? "unknown"} (${sonar.project ?? "no project"})`
                  : sonar.detail ?? "Not fully configured"
                : "Checking..."}
            </dd>
          </dl>
        ) : (
          <p className="help">
            The local worker API is not running in this session, so worker status is unavailable.
          </p>
        )}
        <button type="button" className="button-secondary" onClick={() => void validateWithOmega()}>
          Validate Omega agent spec
        </button>
        {checkNote && (
          <p className="help" role="status">
            {checkNote}
          </p>
        )}
      </div>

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
