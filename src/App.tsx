import { useReducer, useState } from "react";
import { initialState, reducer, runStatusText } from "./lib/state";
import { validateManifest, ManifestError } from "./lib/manifest";
import { Header } from "./components/Header";
import { Welcome } from "./components/Welcome";
import { Setup } from "./components/Setup";
import { NightShift } from "./components/NightShift";
import { PatchReview } from "./components/PatchReview";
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
          ? err.message
          : err instanceof SyntaxError
            ? `manifest: invalid JSON (${err.message})`
            : "manifest: unknown error";
      dispatch({ type: "manifest-invalid", error: message });
    }
  }

  const runContext = state.manifest
    ? `${state.manifest.targetAlias} / ${state.manifest.manifestId}${state.runId ? ` / ${state.runId}` : ""}`
    : "No project selected";
  const checkpoint = state.checkpoint
    ? `checkpoint ${state.checkpoint.completed} done, ${state.checkpoint.pending} pending`
    : null;

  return (
    <div className="app-shell">
      <Header
        surface={state.surface}
        status={runStatusText(state)}
        runContext={runContext}
        checkpoint={checkpoint}
        onNavigate={(surface) => dispatch({ type: "go", surface })}
      />
      <main id="main" className="main">
        {notice && <p className="notice">{notice}</p>}
        {state.surface === "welcome" && (
          <Welcome state={state} onStart={() => dispatch({ type: "go", surface: "setup" })} />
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
        {state.surface === "patch" && <PatchReview state={state} />}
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
