/* global process, setTimeout, console */
/**
 * Crash worker for the pull-the-plug test.
 * Durable workflow: checkpoint after every route, resume from it on restart.
 */
import { existsSync, readFileSync, writeFileSync, renameSync } from "node:fs";
import { join } from "node:path";

const dataDir = process.env.CUE_DATA_DIR;
const total = Number(process.env.WORKER_ROUTES ?? "4");
const delay = Number(process.env.WORKER_DELAY_MS ?? "50");
const mode = process.argv[2] ?? "start";
const cpPath = join(dataDir, "checkpoint.json");

let completed = [];
if (mode === "resume" && existsSync(cpPath)) {
  completed = JSON.parse(readFileSync(cpPath, "utf8")).completedRouteIds;
}

const routes = Array.from({ length: total }, (_, i) => `r${i + 1}`);

for (const route of routes) {
  if (completed.includes(route)) continue;
  await new Promise((r) => setTimeout(r, delay));
  // Work happens BEFORE the checkpoint, then the checkpoint is committed atomically.
  const next = [...completed, route];
  const tmp = `${cpPath}.tmp`;
  writeFileSync(tmp, JSON.stringify({ completedRouteIds: next, pendingRouteIds: routes.filter((r) => !next.includes(r)) }));
  renameSync(tmp, cpPath);
  completed = next;
  console.log(`completed ${route}`);
}
console.log("DONE");
