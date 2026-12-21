import { useReducer, useState } from "react";
import { initialState, reducer, runStatusText } from "./lib/state";
import { validateManifest, ManifestError } from "./lib/manifest";
import { Header } from "./components/Header";
import { Welcome } from "./components/Welcome";
import { Setup } from "./components/Setup";
import { NightShift } from "./components/NightShift";
import { EvidenceFolio } from "./components/EvidenceFolio";
import { RecoveryReview } from "./components/RecoveryReview";

export function App() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [notice, setNotice] = useState<string | null>(null);

  function loadManifest(raw: string): void {
    try {
      const manifest = validateManifest(JSON.parse(raw));
      dispatch({ type: "manifest-loaded", manifest });
      setNotice(null);
    } catch (err) {
      const message =
        err instanceof ManifestError
          ? `${err.field}: ${err.message}`
          : err instanceof SyntaxError
            ? `manifest: invalid JSON (${err.message})`
            : "manifest: unknown error";
      dispatch({ type: "manifest-invalid", error: message });
    }
  }

  return (
    <div className="app-shell">
      <Header
        surface={state.surface}
        status={runStatusText(state)}
        onNavigate={(surface) => dispatch({ type: "go", surface })}
      />
      <main id="main" className="main">
        {notice && <p className="notice">{notice}</p>}
        {state.surface === "welcome" && (
          <Welcome onStart={() => dispatch({ type: "go", surface: "setup" })} />
        )}
        {state.surface === "setup" && (
          <Setup
            manifest={state.manifest}
            error={state.manifestError}
            onLoad={loadManifest}
            onReview={() => dispatch({ type: "go", surface: "nightshift" })}
          />
        )}
        {state.surface === "nightshift" && (
          <NightShift state={state} dispatch={dispatch} onNotice={setNotice} />
        )}
        {state.surface === "folio" && <EvidenceFolio state={state} />}
        {state.surface === "recovery" && (
          <RecoveryReview state={state} dispatch={dispatch} />
        )}
      </main>
      <footer className="footer">
        <span>Local-first. No telemetry. Nothing is uploaded without separate approval.</span>
        <span className="mono">cue 0.1.0</span>
      </footer>
    </div>
  );
}
