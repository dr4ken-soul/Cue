import { useReducer, useState, useEffect } from "react";
import { initialState, reducer, runStatusText } from "./lib/state";
import { validateManifest, ManifestError } from "./lib/manifest";
import { Header } from "./components/Header";
import { Welcome } from "./components/Welcome";
import { Setup } from "./components/Setup";
import { NightShift } from "./components/NightShift";
import { PatchReview } from "./components/PatchReview";
import { EvidenceFolio } from "./components/EvidenceFolio";
import { RecoveryReview } from "./components/RecoveryReview";

type Surface = "welcome" | "setup" | "nightshift" | "patch" | "folio" | "recovery";

function surfaceFromPath(path: string): Surface {
  switch (path) {
    case "/setup":
      return "setup";
    case "/nightshift":
      return "nightshift";
    case "/folio":
      return "folio";
    case "/recovery":
      return "recovery";
    case "/":
    default:
      // default and unknown paths map to the overview (welcome)
      return "welcome";
  }
}

/** Push a new URL reflecting the given surface without reloading. */
function pushUrlForSurface(surface: Surface) {
  const path =
    surface === "welcome"
      ? "/"
      : surface === "setup"
      ? "/setup"
      : surface === "nightshift"
      ? "/nightshift"
      : surface === "folio"
      ? "/folio"
      : surface === "recovery"
      ? "/recovery"
      : "/"; // fallback
  if (window.location.pathname !== path) {
    window.history.pushState(null, "", path);
  }
}

export function App() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [notice, setNotice] = useState<string | null>(null);

  // Sync URL -> app surface on mount and on back/forward navigation
  useEffect(() => {
    const handlePopState = () => {
      const newSurface = surfaceFromPath(window.location.pathname);
      dispatch({ type: "go", surface: newSurface });
    };
    // Initial sync
    handlePopState();
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  // When the app navigates internally, update the URL
  function navigate(surface: Surface) {
    dispatch({ type: "go", surface });
    pushUrlForSurface(surface);
  }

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
        onNavigate={(surface) => navigate(surface)}
      />
      <main id="main" className="main">
        {notice && <p className="notice">{notice}</p>}
        {state.surface === "welcome" && (
          <Welcome state={state} onStart={() => navigate("setup")} />
        )}
        {state.surface === "setup" && (
          <Setup
            manifest={state.manifest}
            error={state.manifestError}
            onLoad={loadManifest}
            onReview={() => navigate("nightshift")}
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
