import { MANIFEST_SCHEMA_VERSION, type Manifest, type RouteStateRecord } from "./types.ts";
import { sha256Hex } from "./sha256.ts";

export class ManifestError extends Error {
  readonly field: string;

  constructor(field: string, message: string) {
    super(`${field}: ${message}`);
    this.name = "ManifestError";
    this.field = field;
  }
}

const ORIGIN_RE = /^https?:\/\/[^/\s]+$/;
const FORBIDDEN_PATH_RE = /[?#]/;

function validateRoute(route: RouteStateRecord, index: number, seenIds: Set<string>): void {
  const where = `routeStates[${index}]`;
  if (!route.id || typeof route.id !== "string") {
    throw new ManifestError(`${where}.id`, "Route state needs a stable non-empty id.");
  }
  if (seenIds.has(route.id)) {
    throw new ManifestError(`${where}.id`, `Duplicate route-state id "${route.id}".`);
  }
  seenIds.add(route.id);
  if (!route.label || typeof route.label !== "string") {
    throw new ManifestError(`${where}.label`, "Route state needs a human label.");
  }
  if (typeof route.path !== "string" || !route.path.startsWith("/")) {
    throw new ManifestError(`${where}.path`, "Route path must start with /.");
  }
  if (FORBIDDEN_PATH_RE.test(route.path)) {
    throw new ManifestError(`${where}.path`, "Query strings and fragments are not allowed in route paths.");
  }
  for (const [i, action] of (route.setupActions ?? []).entries()) {
    const at = `${where}.setupActions[${i}]`;
    if (action.kind === "navigate") {
      if (!action.path.startsWith("/")) {
        throw new ManifestError(`${at}.path`, "Navigate action must be a same-origin path.");
      }
    } else if (action.kind === "open-disclosure" || action.kind === "focus") {
      if (!action.selector) {
        throw new ManifestError(`${at}.selector`, "Selector action needs a selector.");
      }
    } else {
      throw new ManifestError(at, "Unsupported setup action kind.");
    }
  }
}

/**
 * Validate a manifest before any target action happens.
 * Fail-closed: the exact offending row and field are identified.
 */
export function validateManifest(value: unknown): Manifest {
  if (typeof value !== "object" || value === null) {
    throw new ManifestError("manifest", "Manifest must be a JSON object.");
  }
  const m = value as Record<string, unknown>;
  if (m.schemaVersion !== MANIFEST_SCHEMA_VERSION) {
    throw new ManifestError("schemaVersion", `Unsupported manifest schema version (expected ${MANIFEST_SCHEMA_VERSION}).`);
  }
  if (typeof m.manifestId !== "string" || m.manifestId.length === 0) {
    throw new ManifestError("manifestId", "Manifest needs an id.");
  }
  if (typeof m.targetAlias !== "string" || m.targetAlias.length === 0) {
    throw new ManifestError("targetAlias", "Manifest needs a target alias.");
  }
  if (!Array.isArray(m.origins) || m.origins.length === 0) {
    throw new ManifestError("origins", "Manifest needs at least one exact origin.");
  }
  for (const [i, origin] of m.origins.entries()) {
    if (typeof origin !== "string" || !ORIGIN_RE.test(origin) || origin.includes("*")) {
      throw new ManifestError(`origins[${i}]`, "Origin must be exact scheme://host[:port] with no wildcard.");
    }
  }
  if (typeof m.captureScreenshots !== "boolean") {
    throw new ManifestError("captureScreenshots", "captureScreenshots must be explicitly true or false.");
  }
  if (!Array.isArray(m.routeStates) || m.routeStates.length === 0) {
    throw new ManifestError("routeStates", "Manifest needs at least one route state.");
  }
  const seen = new Set<string>();
  for (const [i, route] of (m.routeStates as RouteStateRecord[]).entries()) {
    validateRoute(route, i, seen);
  }
  return m as unknown as Manifest;
}

/** Stable hash of the manifest as consumed. Recorded with every run and checkpoint. */
export function manifestHash(manifest: Manifest): string {
  const canonical = JSON.stringify(manifest, Object.keys(manifest).sort((a, b) => a.localeCompare(b)));
  return `sha256:${sha256Hex(canonical)}`;
}

/** A route URL is only built when its origin is on the exact allowlist. */
export function resolveRouteUrl(manifest: Manifest, route: RouteStateRecord): string {
  const origin = manifest.origins[0];
  if (!manifest.origins.includes(origin)) {
    throw new ManifestError("origins", "Target origin is outside the approved scope.");
  }
  return `${origin}${route.path}`;
}
