import type { CueState } from "../lib/state";

const RAIL: Array<{ id: CueState["surface"]; label: string }> = [
  { id: "welcome", label: "Overview" },
  { id: "setup", label: "Setup" },
  { id: "nightshift", label: "Night Shift" },
  { id: "folio", label: "Evidence Folio" },
];

export function Header(props: {
  surface: CueState["surface"];
  status: string;
  runContext: string;
  checkpoint: string | null;
  onNavigate: (surface: CueState["surface"]) => void;
}) {
  return (
    <header className="header">
      <div className="brand">
        <img className="brand-mark" src="/assets/cue-logo.png" alt="" aria-hidden="true" />
        <span className="brand-word">Cue</span>
      </div>
      <nav aria-label="Primary" className="rail">
        {RAIL.map((s) => (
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
      <div className="header-context">
        <p className="mono header-status" aria-live="polite">
          {props.status}
        </p>
        <p className="mono header-sub">{props.runContext}</p>
        {props.checkpoint && <p className="mono header-sub">{props.checkpoint}</p>}
      </div>
    </header>
  );
}
