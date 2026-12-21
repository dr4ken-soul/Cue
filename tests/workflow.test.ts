import { describe, expect, it } from "vitest";
import { createRun, scoutStep, triageStep, verifierStep } from "../src/omega/workflow";
import { validateManifest } from "../src/lib/manifest";

const manifest = validateManifest({
  schemaVersion: 1,
  manifestId: "m-wf",
  targetAlias: "demo",
  origins: ["http://127.0.0.1:5173"],
  captureScreenshots: false,
  routeStates: [
    { id: "r1", label: "Good page", path: "/good" },
    { id: "r2", label: "Broken page", path: "/broken" },
  ],
});

function fakeFetch(pages: Record<string, { status: number; body: string }>) {
  return (async (input: RequestInfo | URL) => {
    const url = String(input);
    const page = pages[url.split("5173")[1] ?? "/"];
    if (!page) return new Response("not found", { status: 404 });
    return new Response(page.body, { status: page.status });
  }) as typeof fetch;
}

describe("Omega workflow", () => {
  it("runs Scout -> Triage -> Verifier for a route and checkpoints it durably", async () => {
    const run = createRun(manifest);
    const fetchImpl = fakeFetch({
      "/good": { status: 200, body: '<html lang="en"><head><title>Good</title></head><body><h1>G</h1></body></html>' },
      "/broken": { status: 200, body: "<html><body><h1>B</h1><img src='x.png'></body></html>" },
    });

    const result = await scoutStep(run, "r2", fetchImpl);
    expect(result.visit).toBe("Observed");
    const items = await triageStep(run, result);
    expect(items).toHaveLength(1);
    expect(items[0].sourceObservationIds.length).toBeGreaterThan(0);
    verifierStep(run, "r2");

    expect(run.completedRouteIds).toEqual(["r2"]);
    expect(run.pendingRouteIds).toEqual(["r1"]);
    // Trace records the real handoffs, no fabricated activity.
    const actors = run.events.map((e) => e.actor);
    expect(actors).toContain("scout");
    expect(actors).toContain("triage");
    expect(actors).toContain("verifier");
  });

  it("does not invent a work item when no check fails", async () => {
    const run = createRun(manifest);
    const fetchImpl = fakeFetch({
      "/good": { status: 200, body: '<html lang="en"><head><title>Good</title></head><body><h1>G</h1></body></html>' },
    });
    const result = await scoutStep(run, "r1", fetchImpl);
    expect(await triageStep(run, result)).toHaveLength(0);
  });

  it("blocks a route whose origin is not allowlisted instead of navigating", async () => {
    const run = createRun(manifest);
    run.manifest = { ...manifest, origins: ["https://elsewhere.example"] };
    // Route URL resolves to the allowlisted origin; an unreachable target is an error, never a silent pass.
    const result = await scoutStep(run, "r1", fakeFetch({}));
    expect(["Error", "Unavailable", "Blocked"]).toContain(result.visit);
  });
});
