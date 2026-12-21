/**
 * Cue patrol engine.
 * Fetches each approved route state over HTTP (read-only GET only), runs
 * deterministic observations, and returns records. No crawling, no following
 * links, no form submission, no origin substitution.
 */
import { resolveRouteUrl } from "../lib/manifest.ts";
import { observePage, type RuleObservation } from "../lib/observations.ts";
import type { Manifest, RouteStateRecord } from "../lib/types.ts";

export interface PatrolResult {
  routeId: string;
  visit: "Observed" | "Blocked" | "Error" | "Unavailable";
  reason?: string;
  observations: RuleObservation[];
}

export interface PatrolOptions {
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}

export async function patrolRoute(
  manifest: Manifest,
  route: RouteStateRecord,
  options: PatrolOptions = {},
): Promise<PatrolResult> {
  const fetchImpl = options.fetchImpl ?? fetch;
  let url: string;
  try {
    url = resolveRouteUrl(manifest, route);
  } catch (err) {
    return {
      routeId: route.id,
      visit: "Blocked",
      reason: err instanceof Error ? err.message : "Origin is outside the approved scope.",
      observations: [],
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeoutMs ?? 15_000);
  try {
    const res = await fetchImpl(url, {
      method: "GET",
      redirect: "manual",
      signal: controller.signal,
      headers: { "User-Agent": "Cue-Patrol/0.1 (local accessibility triage)" },
    });
    const body = await res.text();
    const observations = observePage({
      html: body,
      status: res.status,
      title: /<title[^>]*>([\s\S]*?)<\/title>/i.exec(body)?.[1] ?? null,
      lang: /<html\b[^>]*\blang\s*=\s*"([^"]*)"/i.exec(body)?.[1] ?? null,
    });
    return {
      routeId: route.id,
      visit: res.status >= 200 && res.status < 400 ? "Observed" : "Error",
      reason: res.status >= 200 && res.status < 400 ? undefined : `HTTP ${res.status}`,
      observations,
    };
  } catch (err) {
    const aborted = err instanceof Error && err.name === "AbortError";
    return {
      routeId: route.id,
      visit: aborted ? "Unavailable" : "Error",
      reason: aborted ? "Target timed out." : "Target unreachable.",
      observations: [],
    };
  } finally {
    clearTimeout(timer);
  }
}
