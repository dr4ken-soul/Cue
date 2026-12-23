import { describe, expect, it } from "vitest";
import { hidesContent } from "../src/omega/review-policy";

describe("Repair review policy", () => {
  it("rejects changes that hide content to satisfy a check", () => {
    expect(hidesContent('<h1 style="display: none" aria-hidden="true">Cue</h1>')).toBe(true);
    expect(hidesContent("<h1 hidden>Cue</h1>")).toBe(true);
    expect(hidesContent('<div className="sr-only">Cue</div>')).toBe(true);
    expect(hidesContent("<span style={{ visibility: 'hidden' }}>x</span>")).toBe(true);
  });

  it("accepts ordinary code and legitimate overflow styling", () => {
    expect(hidesContent("const surface = pathToSurface(window.location.pathname);")).toBe(false);
    expect(hidesContent('<section style={{ overflow: "hidden" }}>')).toBe(false);
    expect(hidesContent('case "/setup":')).toBe(false);
  });
});
