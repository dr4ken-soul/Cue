import { describe, expect, it } from "vitest";
import { createRun, scoutStep, triageStep } from "../src/omega/workflow";
import { validateManifest } from "../src/lib/manifest";
import type { Renderer } from "../src/patrol/render";

const manifest = validateManifest({
  schemaVersion: 1,
  manifestId: "m-render",
  targetAlias: "demo",
  origins: ["http://127.0.0.1:5173"],
  captureScreenshots: false,
  routeStates: [
    { id: "r-home", label: "Home", path: "/" },
    { id: "r-setup", label: "Setup", path: "/setup" },
  ],
});

const shell = '<html lang="en"><head><title>App</title></head><body><div id="root"></div></body></html>';

/**
 * Renderer stub that returns a fixed rendered DOM per path.
 * @param {Record<string, string>} bodies Rendered <body> markup per URL path.
 * @returns {Renderer} A renderer that never starts a browser.
 */
function fakeRenderer(bodies: Record<string, string>): Renderer {
  return {
    render: async (url: string) => ({
      status: 200,
      html: `<html lang="en"><head><title>App</title></head><body>${bodies[new URL(url).pathname] ?? ""}</body></html>`,
    }),
    close: async () => undefined,
  };
}

describe("Rendered patrol", () => {
  it("reads headings from the rendered DOM, not the raw shell", async () => {
    const run = createRun(manifest);
    const raw = await scoutStep(run, "r-home", (async () => new Response(shell, { status: 200 })) as typeof fetch);
    expect(raw.source).toBe("http");
    expect(raw.observations.find((o) => o.check === "single-h1")?.result).toBe("fail");

    const rendered = createRun(manifest);
    rendered.renderer = fakeRenderer({ "/": "<h1>Home</h1>", "/setup": "<h1>Setup</h1>" });
    const home = await scoutStep(rendered, "r-home");
    expect(home.source).toBe("rendered");
    expect(home.observations.find((o) => o.check === "single-h1")?.result).toBe("pass");
  });

  it("flags a route that renders another route's state and scopes the repair to the app shell", async () => {
    const run = createRun(manifest);
    run.renderer = fakeRenderer({ "/": "<h1>Home</h1>", "/setup": "<h1>Home</h1>" });
    await scoutStep(run, "r-home");
    const setup = await scoutStep(run, "r-setup");
    const check = setup.observations.find((o) => o.check === "distinct-state");
    expect(check?.result).toBe("fail");
    expect(check?.detail).toContain("r-home");
    const items = await triageStep(run, setup);
    expect(items[0].fileScope).toEqual(["src/App.tsx"]);
  });

  it("passes distinct-state when each route renders its own heading", async () => {
    const run = createRun(manifest);
    run.renderer = fakeRenderer({ "/": "<h1>Home</h1>", "/setup": "<h1>Setup</h1>" });
    await scoutStep(run, "r-home");
    const setup = await scoutStep(run, "r-setup");
    expect(setup.observations.find((o) => o.check === "distinct-state")?.result).toBe("pass");
  });
});
