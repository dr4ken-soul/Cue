import { describe, expect, it } from "vitest";
import { ManifestError, manifestHash, resolveRouteUrl, validateManifest } from "../src/lib/manifest";

const good = {
  schemaVersion: 1,
  manifestId: "m-1",
  targetAlias: "local-demo",
  origins: ["http://127.0.0.1:5173"],
  captureScreenshots: false,
  routeStates: [
    { id: "r1", label: "Home", path: "/" },
    { id: "r2", label: "Detail", path: "/detail", setupActions: [{ kind: "open-disclosure", selector: "#more" }] },
  ],
};

describe("validateManifest", () => {
  it("accepts a well-formed manifest", () => {
    expect(validateManifest(good).routeStates).toHaveLength(2);
  });

  it("names the exact offending field for a wildcard origin", () => {
    const bad = { ...good, origins: ["http://*"] };
    expect(() => validateManifest(bad)).toThrowError(/origins\[0\]/);
    expect(() => validateManifest(bad)).toThrow(ManifestError);
  });

  it("rejects query strings and fragments in route paths", () => {
    const bad = { ...good, routeStates: [{ id: "r1", label: "Home", path: "/?token=x" }] };
    expect(() => validateManifest(bad)).toThrowError(/query strings and fragments/i);
  });

  it("rejects duplicate route ids", () => {
    const bad = { ...good, routeStates: [good.routeStates[0], good.routeStates[0]] };
    expect(() => validateManifest(bad)).toThrowError(/Duplicate route-state id/);
  });

  it("rejects an unsupported schema version", () => {
    expect(() => validateManifest({ ...good, schemaVersion: 99 })).toThrowError(/schemaVersion/);
  });

  it("hashes stably for the same manifest", () => {
    expect(manifestHash(validateManifest(good))).toBe(manifestHash(validateManifest(good)));
  });
});

describe("resolveRouteUrl", () => {
  it("builds the URL only from an allowlisted origin", () => {
    const m = validateManifest(good);
    expect(resolveRouteUrl(m, m.routeStates[0])).toBe("http://127.0.0.1:5173/");
  });
});
