import { useState } from "react";
import type { CueState } from "../lib/state";

/**
 * Welcome / Overview. Hero is centered with one CTA only when a real public
 * Quickstart exists (it does not yet, so no CTA is rendered). The Patrol UI
 * below the headline is the live empty-state workspace, not a mock.
 */
export function Welcome(props: { state: CueState; onStart: () => void }) {
  const [showLimits, setShowLimits] = useState(false);
  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <p className="eyebrow mono">The evidence folio for route states</p>
        <h1 id="hero-title">Follow the route states, not just the first page.</h1>
        <p className="hero-copy">
          Cue patrols an approved set of route states, traces what happened, and
          prepares evidence-linked repair candidates for human review.
        </p>
        <button type="button" className="button-primary" onClick={props.onStart}>
          Set up a patrol
        </button>

        <div className="hero-panel" aria-label="Patrol workspace, current state">
          <div className="hero-panel-head mono">
            <span>NIGHT SHIFT</span>
            <span>{props.state.runId ? props.state.lifecycle : "No run selected"}</span>
          </div>
          {props.state.rows.length === 0 ? (
            <p className="hero-empty">
              No patrol run is selected. Load a manifest in Setup to begin.
            </p>
          ) : (
            <ul className="hero-routes">
              {props.state.rows.map((row) => (
                <li key={row.route.id}>
                  <span>{row.route.label}</span>
                  <span className="mono">
                    {row.visit} / {row.disposition} / {row.evidence}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="story story-route" aria-labelledby="story-route-title">
        <div className="story-copy">
          <p className="eyebrow mono">Route / Patrol</p>
          <h2 id="story-route-title">Every route state keeps its own record.</h2>
          <p>
            A manifest lists exactly which route states may be visited, in order,
            with an exact origin allowlist. No crawling, no unlisted origins, no
            form submission. Each visit gets a stable ID that the index, inspector,
            trace and report all share.
          </p>
        </div>
        <div className="story-art" role="img" aria-label="Illustration: ordered route states along a patrol path.">
          <ol className="route-strip">
            <li>/</li>
            <li>/detail</li>
            <li>/settings</li>
            <li aria-current="step">/settings/modal</li>
          </ol>
        </div>
      </section>

      <section className="story story-evidence" aria-labelledby="story-evidence-title">
        <div className="story-copy">
          <p className="eyebrow mono">Evidence / Audit</p>
          <h2 id="story-evidence-title">The folio is a provenance index, not a scorecard.</h2>
          <p>
            Every artifact names its source, the route state it belongs to, and
            when it was captured. Missing, failed or redacted evidence is labelled
            plainly. SonarQube code quality is reported separately from
            accessibility observations. There is no compliance score.
          </p>
        </div>
        <img
          className="story-foreground"
          src="/assets/cue-evidence-audit-foreground.png"
          alt="Two overlapping manila folders, with the rear folder tab visible behind the front folder."
        />
      </section>

      <section className="limits" aria-labelledby="limits-title">
        <h2 id="limits-title">Limits and local-data boundary</h2>
        <ul>
          <li>Automated observations are evidence for review, not a WCAG conformance verdict.</li>
          <li>Local-first means data stays on this machine by default. It does not mean encrypted or offline.</li>
          <li>The desktop target is Windows 11 x64 24H2 or later. Windows 10 22H2 is compatibility only.</li>
          <li>Narrow screens are review-only: reading and inspecting, never authoring or controlling a run.</li>
        </ul>
        <button
          type="button"
          className="button-secondary"
          aria-expanded={showLimits}
          onClick={() => setShowLimits((v) => !v)}
        >
          {showLimits ? "Hide" : "Show"} what this build can and cannot do today
        </button>
        {showLimits && (
          <p className="help">
            Implemented: manifest validation, rendered-page observations of allowlisted
            routes, a durable checkpointed Omega workflow with three role-scoped agents,
            Recovery Review, an Evidence Folio with local export and scoped deletion, and a
            Patch Review surface for candidates. Verified: a six-hour unattended run, a live
            pull-the-plug resume, a Tirion repair that passed review, tests and the SonarQube
            gate, native checks on Windows 11 and x64 Windows, and automated keyboard, axe
            and NVDA checks. Not yet verified: Windows 10, a Windows 11 desktop on x64
            hardware, and a person listening with a screen reader.
          </p>
        )}
      </section>
    </>
  );
}
