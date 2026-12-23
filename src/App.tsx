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

export function App() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [notice, setNotice] = useState<string | null>(null);

  // Load manifest from raw JSON text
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

  // Convert a pathname to a surface name, defaulting to "welcome"
  const pathToSurface = (path: string): Surface => {
    switch (path) {
      case "/":
        return "welcome";
      case "/setup":
        return "setup";
      case "/nightshift":
        return "nightshift";
      case "/folio":
        return "folio";
      case "/recovery":
        return "recovery";
      default:
        return "welcome";
    }
  };

  // On first render, sync the URL with the current surface
  useEffect(() => {
    const initialSurface = pathToSurface(window.location.pathname);
    dispatch({ type: "go", surface: initialSurface });
    // Listen for back/forward navigation
    const onPopState = () => {
      const surface = pathToSurface(window.location.pathname);
      dispatch({ type: "go", surface });
    };
    window.addEventListener("popstate", onPopState);
    return () => {
      window.removeEventListener("popstate", onPopState);
    };
  }, []);

  // Wrap navigation so it also updates the browser URL
  const navigate = (surface: Surface) => {
    dispatch({ type: "go", surface });
    const path = (() => {
      switch (surface) {
        case "welcome":
          return "/";
        case "setup":
          return "/setup";
        case "nightshift":
          return "/nightshift";
        case "folio":
          return "/folio";
        case "recovery":
          return "/recovery";
        case "patch":
          return "/patch"; // not part of manifest but kept for existing behaviour
        default:
          return "/";
      }
    })();
    if (window.location.pathname !== path) {
      window.history.pushState(null, "", path);
    }
  };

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
        onNavigate={(surface) => navigate(surface as Surface)}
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
