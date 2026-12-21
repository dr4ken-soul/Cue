import type { Checkpoint } from "./types";

export const CHECKPOINT_SCHEMA_VERSION = 1;
export const RUNTIME_VERSION = "cue-0.1.0";

export interface CheckpointIdentity {
  runId: string;
  manifestHash: string;
  targetAlias: string;
}

/**
 * Resume is only allowed when the checkpoint belongs to the same run,
 * manifest revision and target. Mismatch blocks continuation and preserves
 * the checkpoint for review (APP_BLUEPRINT.md section 6.4, invariant 5).
 */
export function validateCheckpoint(checkpoint: Checkpoint, identity: CheckpointIdentity): { ok: true } | { ok: false; reason: string } {
  if (checkpoint.schemaVersion !== CHECKPOINT_SCHEMA_VERSION) {
    return { ok: false, reason: "This checkpoint was written by a different Cue schema version." };
  }
  if (checkpoint.runId !== identity.runId) {
    return { ok: false, reason: "This checkpoint belongs to a different run." };
  }
  if (checkpoint.manifestHash !== identity.manifestHash) {
    return { ok: false, reason: "This checkpoint was created for a different manifest revision. Resume is blocked." };
  }
  if (checkpoint.targetAlias !== identity.targetAlias) {
    return { ok: false, reason: "This checkpoint was created for a different target." };
  }
  const completed = new Set(checkpoint.completedRouteIds);
  const overlap = checkpoint.pendingRouteIds.filter((id) => completed.has(id));
  if (overlap.length > 0) {
    return { ok: false, reason: `Checkpoint is corrupt: ${overlap.join(", ")} listed as both completed and pending.` };
  }
  return { ok: true };
}

/** The next unfinished route, in manifest order. Never a silent restart. */
export function nextPendingRoute(checkpoint: Checkpoint): string | null {
  return checkpoint.pendingRouteIds[0] ?? null;
}

export function serializeCheckpoint(cp: Checkpoint): string {
  return JSON.stringify(cp, null, 2) + "\n";
}

export function parseCheckpoint(raw: string): Checkpoint {
  const value = JSON.parse(raw) as Checkpoint;
  for (const key of ["runId", "manifestHash", "targetAlias", "schemaVersion", "completedRouteIds", "pendingRouteIds"] as const) {
    if (!(key in value)) {
      throw new Error(`Corrupt checkpoint: missing ${key}.`);
    }
  }
  return value;
}
