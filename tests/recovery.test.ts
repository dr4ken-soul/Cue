/**
 * Pull-the-plug recovery test, for real:
 * a child process runs a durable workflow, writes a checkpoint after each
 * route, and is SIGKILLed mid-run. The parent then restarts it in resume mode
 * and asserts no completed route repeats and the run continues from the
 * next unfinished step.
 */
import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const WORKER = join(__dirname, "fixtures", "crash-worker.mjs");

describe("pull-the-plug recovery", () => {
  it("resumes from the durable checkpoint without repeating completed work", async () => {
    const dataDir = mkdtempSync(join(tmpdir(), "cue-crash-"));
    const env = { ...process.env, CUE_DATA_DIR: dataDir, WORKER_ROUTES: "4", WORKER_DELAY_MS: "40" };

    // Phase 1: run until the process is killed mid-work.
    const first = spawn(process.execPath, [WORKER, "start"], { env });
    let firstOut = "";
    first.stdout.on("data", (d: Buffer) => (firstOut += d.toString()));
    await new Promise<void>((resolve) => {
      const check = setInterval(() => {
        // Kill only after route 2 finished: a real mid-task interruption.
        if (firstOut.includes("completed r2")) {
          clearInterval(check);
          first.kill("SIGKILL");
          resolve();
        }
      }, 10);
    });
    await new Promise((r) => first.on("exit", r));

    const checkpointAfterCrash = JSON.parse(readFileSync(join(dataDir, "checkpoint.json"), "utf8"));
    expect(checkpointAfterCrash.completedRouteIds).toEqual(expect.arrayContaining(["r1", "r2"]));
    expect(checkpointAfterCrash.completedRouteIds).not.toContain("r3");

    // Phase 2: restart in resume mode and let it finish.
    const second = spawnSync(process.execPath, [WORKER, "resume"], { env, encoding: "utf8" });
    expect(second.status).toBe(0);
    const lines = second.stdout.trim().split("\n");

    // No completed route was repeated after resume.
    expect(lines.filter((l) => l === "completed r1")).toHaveLength(0);
    expect(lines.filter((l) => l === "completed r2")).toHaveLength(0);
    expect(lines).toEqual(expect.arrayContaining(["completed r3", "completed r4"]));
    expect(lines.filter((l) => l === "completed r3")).toHaveLength(1);
  }, 30000);
});
