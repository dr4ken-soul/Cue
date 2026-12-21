/**
 * Local Cue API for the UI: start/resume a run, stop, simulate a crash,
 * and read the morning report. Runs only on loopback.
 */
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { createRun, newRunId, scoutStep, sonarIntake, triageStep, verifierStep, type OmegaRun } from "../src/omega/workflow.ts";
import { validateManifest } from "../src/lib/manifest.ts";
import { appendEvent, deleteRun, exportRun, listRunFiles, loadCheckpointRaw, runDir, saveCheckpoint, writeMorningReport } from "../src/lib/run-store.ts";
import { providerConfigFromEnv } from "../src/lib/provider.ts";
import { RUNTIME_VERSION, CHECKPOINT_SCHEMA_VERSION, parseCheckpoint } from "../src/lib/checkpoint.ts";
import type { Checkpoint, Manifest } from "../src/lib/types.ts";

const PORT = Number(process.env.PORT ?? 8787);

type RunState = OmegaRun & { stopped: boolean; results: Map<string, Awaited<ReturnType<typeof scoutStep>>> };

const runs = new Map<string, RunState>();
const pending: string[] = [];

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (chunk: Buffer) => (data += chunk.toString()));
    req.on("end", () => resolve(data));
    req.on("error", reject);
  });
}

function json(res: ServerResponse, status: number, body: unknown): void {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(body));
}

function checkpointFor(run: RunState): Checkpoint {
  return {
    runId: run.runId,
    manifestHash: run.manifestHash,
    targetAlias: run.manifest.targetAlias,
    completedRouteIds: run.completedRouteIds,
    pendingRouteIds: run.pendingRouteIds,
    activeTaskId: run.pendingRouteIds[0] ?? null,
    attemptCount: 0,
    schemaVersion: CHECKPOINT_SCHEMA_VERSION,
    runtimeVersion: RUNTIME_VERSION,
    savedAt: new Date().toISOString(),
  };
}

function persist(run: RunState): void {
  saveCheckpoint(run.runId, JSON.stringify(checkpointFor(run), null, 2) + "\n");
}

/** Advance the durable workflow by exactly one route state. */
async function step(run: RunState): Promise<boolean> {
  const routeId = pending[0];
  if (!routeId) return false;
  const result = await scoutStep(run, routeId);
  run.results.set(routeId, result);
  await triageStep(run, result, providerConfigFromEnv(process.env));
  verifierStep(run, routeId);
  pending.shift();
  persist(run);
  return true;
}

async function handle(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const url = req.url ?? "/";

  if (req.method === "POST" && url === "/api/run") {
    const body = JSON.parse(await readBody(req)) as { manifest: Manifest; resume?: boolean };
    const manifest = validateManifest(body.manifest);
    const runId = body.resume && runs.size > 0 ? [...runs.keys()][0] : newRunId();
    const run: RunState = {
      ...createRun(manifest, runId),
      stopped: false,
      results: new Map(),
    };
    runs.set(runId, run);
    pending.length = 0;
    pending.push(...run.pendingRouteIds);
    persist(run);
    await sonarIntake(run, process.env);

    // Execute the whole manifest, one durable step at a time.
    while (pending.length > 0 && !run.stopped) {
      await step(run);
    }

    const rows = run.manifest.routeStates.map((route) => {
      const result = run.results.get(route.id);
      return {
        route,
        visit: result?.visit ?? "Pending",
        disposition: "Not reviewed" as const,
        evidence: result ? (result.observations.length > 0 ? "Available" : "Missing") : "Not captured",
      };
    });

    for (const ev of run.events) appendEvent(runId, ev);
    writeMorningReport(runId, morningReport(run));

    json(res, 200, {
      runId,
      rows,
      events: run.events.map((e, i) => ({ seq: i + 1, ...e })),
      lifecycle: pending.length === 0 ? "Complete" : "Interrupted",
    });
    return;
  }

  const stopMatch = /^\/api\/run\/([^/]+)\/stop$/.exec(url);
  if (req.method === "POST" && stopMatch) {
    const run = runs.get(stopMatch[1]);
    if (run) {
      run.stopped = true;
      persist(run);
    }
    json(res, 200, { stopped: Boolean(run) });
    return;
  }

  const crashMatch = /^\/api\/run\/([^/]+)\/crash$/.exec(url);
  if (req.method === "POST" && crashMatch) {
    const run = runs.get(crashMatch[1]);
    if (run) {
      run.stopped = true;
      // Deliberately no final persist: the last durable checkpoint is what survives.
      appendEvent(run.runId, {
        at: new Date().toISOString(),
        actor: "system",
        summary: "Process terminated mid-task (pull-the-plug test).",
        result: "error",
      });
    }
    json(res, 200, { crashed: Boolean(run) });
    return;
  }

  const reportMatch = /^\/api\/run\/([^/]+)\/report$/.exec(url);
  if (req.method === "GET" && reportMatch) {
    const path = join(runDir(reportMatch[1]), "morning-report.md");
    if (!existsSync(path)) {
      json(res, 404, { error: "No report for this run." });
      return;
    }
    res.writeHead(200, { "Content-Type": "text/markdown" });
    res.end(readFileSync(path, "utf8"));
    return;
  }

  const cpMatch = /^\/api\/run\/([^/]+)\/checkpoint$/.exec(url);
  if (req.method === "GET" && cpMatch) {
    const raw = loadCheckpointRaw(cpMatch[1]);
    json(res, raw ? 200 : 404, raw ? parseCheckpoint(raw) : { error: "No checkpoint." });
    return;
  }

  const filesMatch = /^\/api\/run\/([^/]+)\/files$/.exec(url);
  if (req.method === "GET" && filesMatch) {
    json(res, 200, { runId: filesMatch[1], files: listRunFiles(filesMatch[1]) });
    return;
  }

  const exportMatch = /^\/api\/run\/([^/]+)\/export$/.exec(url);
  if (req.method === "POST" && exportMatch) {
    const body = JSON.parse(await readBody(req)) as { destination?: string };
    if (!body.destination) {
      json(res, 400, { error: "A destination folder is required for a local export." });
      return;
    }
    try {
      const written = exportRun(exportMatch[1], body.destination);
      json(res, 200, { exported: written });
    } catch (err) {
      json(res, 400, { error: err instanceof Error ? err.message : "Export failed." });
    }
    return;
  }

  const deleteMatch = /^\/api\/run\/([^/]+)$/.exec(url);
  if (req.method === "DELETE" && deleteMatch) {
    const body = JSON.parse(await readBody(req) || "{}") as { confirm?: boolean };
    if (body.confirm !== true) {
      json(res, 400, {
        error: "Deletion requires explicit confirmation.",
        runId: deleteMatch[1],
        willDelete: listRunFiles(deleteMatch[1]),
      });
      return;
    }
    const files = listRunFiles(deleteMatch[1]);
    deleteRun(deleteMatch[1]);
    runs.delete(deleteMatch[1]);
    json(res, 200, { deleted: deleteMatch[1], files });
    return;
  }

  json(res, 404, { error: "Not found." });
}

function morningReport(run: RunState): string {
  const lines = [
    `# Cue Morning Report`,
    ``,
    `Run: ${run.runId}`,
    `Target: ${run.manifest.targetAlias}`,
    `Manifest: ${run.manifest.manifestId} (${run.manifestHash})`,
    `Routes completed: ${run.completedRouteIds.length} of ${run.manifest.routeStates.length}`,
    `Work items: ${run.workItems.length}`,
    ``,
    `## Route results`,
    ...run.manifest.routeStates.map((r) => {
      const result = run.results.get(r.id);
      return `- ${r.id} (${r.label}): ${result?.visit ?? "Pending"}${result?.reason ? ` - ${result.reason}` : ""}`;
    }),
    ``,
    `This report separates observations from review. It is not a compliance score.`,
    ``,
  ];
  return lines.join("\n");
}

createServer((req, res) => {
  handle(req, res).catch((err: unknown) => {
    json(res, 500, { error: err instanceof Error ? err.message : "Internal error" });
  });
}).listen(PORT, "127.0.0.1", () => {
  console.log(`Cue local API listening on http://127.0.0.1:${PORT}`);
});
