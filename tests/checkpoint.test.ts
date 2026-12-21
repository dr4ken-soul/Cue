import { describe, expect, it } from "vitest";
import { validateCheckpoint, nextPendingRoute, parseCheckpoint, serializeCheckpoint, CHECKPOINT_SCHEMA_VERSION, RUNTIME_VERSION } from "../src/lib/checkpoint";
import type { Checkpoint } from "../src/lib/types";

function cp(overrides: Partial<Checkpoint> = {}): Checkpoint {
  return {
    runId: "run-1",
    manifestHash: "sha256:abc",
    targetAlias: "local-demo",
    completedRouteIds: ["r1"],
    pendingRouteIds: ["r2", "r3"],
    activeTaskId: "r2",
    attemptCount: 1,
    schemaVersion: CHECKPOINT_SCHEMA_VERSION,
    runtimeVersion: RUNTIME_VERSION,
    savedAt: "2026-12-20T00:00:00Z",
    ...overrides,
  };
}

const identity = { runId: "run-1", manifestHash: "sha256:abc", targetAlias: "local-demo" };

describe("checkpoint recovery", () => {
  it("allows resume when run, manifest and target match", () => {
    expect(validateCheckpoint(cp(), identity)).toEqual({ ok: true });
    expect(nextPendingRoute(cp())).toBe("r2");
  });

  it("blocks resume after the manifest changed", () => {
    const result = validateCheckpoint(cp(), { ...identity, manifestHash: "sha256:changed" });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason).toMatch(/different manifest revision/);
  });

  it("blocks resume for a different run", () => {
    const result = validateCheckpoint(cp(), { ...identity, runId: "run-2" });
    expect(result.ok).toBe(false);
  });

  it("detects a corrupt checkpoint listing a route as both completed and pending", () => {
    const result = validateCheckpoint(cp({ pendingRouteIds: ["r1", "r2"] }), identity);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason).toMatch(/corrupt/);
  });

  it("refuses a checkpoint from another schema version", () => {
    const result = validateCheckpoint(cp({ schemaVersion: 99 }), identity);
    expect(result.ok).toBe(false);
  });

  it("round-trips through serialization", () => {
    expect(parseCheckpoint(serializeCheckpoint(cp()))).toEqual(cp());
  });

  it("rejects a malformed checkpoint", () => {
    expect(() => parseCheckpoint('{"runId":"x"}')).toThrow(/Corrupt checkpoint/);
  });
});
