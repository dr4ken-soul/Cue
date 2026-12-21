import { mkdtempSync, existsSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { exportRun, listRunFiles, deleteRun, saveCheckpoint, appendEvent, ensureRunDir } from "../src/lib/run-store";

describe("run store export and delete", () => {
  it("lists, exports to a chosen folder, and deletes only the run", () => {
    process.env.CUE_DATA_DIR = mkdtempSync(join(tmpdir(), "cue-store-"));
    ensureRunDir("run-x");
    saveCheckpoint("run-x", '{"runId":"run-x"}');
    appendEvent("run-x", { at: "2026-12-20T00:00:00Z", actor: "system", summary: "hi", result: "info" });

    const files = listRunFiles("run-x");
    expect(files).toEqual(["checkpoint.json", "events.jsonl"]);

    const dest = mkdtempSync(join(tmpdir(), "cue-export-"));
    const written = exportRun("run-x", dest);
    expect(written.sort()).toEqual(["run-x/checkpoint.json", "run-x/events.jsonl"]);
    expect(existsSync(join(dest, "run-x", "events.jsonl"))).toBe(true);

    deleteRun("run-x");
    expect(existsSync(join(process.env.CUE_DATA_DIR!, "runs", "run-x"))).toBe(false);
    expect(readdirSync(dest)).toEqual(["run-x"]);
  });

  it("refuses to export into the run directory itself", () => {
    process.env.CUE_DATA_DIR = mkdtempSync(join(tmpdir(), "cue-store-"));
    ensureRunDir("run-y");
    expect(() => exportRun("run-y", join(process.env.CUE_DATA_DIR!, "runs", "run-y"))).toThrow(/outside the run directory/);
  });
});
