import type { CueState } from "../lib/state";

const SURFACES: Array<{ id: CueState["surface"]; label: string }> = [
  { id: "welcome", label: "Overview" },
  { id: "setup", label: "Setup" },
  { id: "nightshift", label: "Night Shift" },
  { id: "folio", label: "Evidence Folio" },
];

export function Header(props: {
  surface: CueState["surface"];
  status: string;
  onNavigate: (surface: CueState["surface"]) => void;
}) {
  return (
    <header className="header">
      <div className="brand">
        <img className="brand-mark" src="/assets/cue-logo.png" alt="" aria-hidden="true" />
        <span className="brand-word">Cue</span>
      </div>
      <nav aria-label="Primary" className="nav">
        {SURFACES.map((s) => (
          <button
            key={s.id}
            type="button"
            className={props.surface === s.id ? "nav-item nav-item-active" : "nav-item"}
            aria-current={props.surface === s.id ? "page" : undefined}
            onClick={() => props.onNavigate(s.id)}
          >
            {s.label}
          </button>
        ))}
      </nav>
      <p className="header-status mono" aria-live="polite">
        {props.status}
      </p>
    </header>
  );
}
