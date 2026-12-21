export function Welcome(props: { onStart: () => void }) {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <p className="eyebrow mono">The evidence folio for route states</p>
      <h1 id="hero-title">Follow the route states, not just the first page.</h1>
      <p className="hero-copy">
        Cue patrols an approved set of route states, traces what happened, and
        prepares evidence-linked repair candidates for human review. Automation
        is evidence for review, not a WCAG verdict.
      </p>
      <button type="button" className="button-primary" onClick={props.onStart}>
        Set up a patrol
      </button>
      <div className="hero-panel" aria-label="Patrol workspace preview">
        <div className="hero-panel-head mono">
          <span>NIGHT SHIFT</span>
          <span>No run selected</span>
        </div>
        <p className="hero-empty">
          Planning only, no patrol run is available. Load a manifest to begin.
        </p>
      </div>
    </section>
  );
}
