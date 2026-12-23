/**
 * Cue patrol engine.
 * Fetches each approved route state over HTTP (read-only GET only), runs
 * deterministic observations, and returns records. No crawling, no following
 * links, no form submission, no origin substitution.
 */
import { resolveRouteUrl } from "../lib/manifest.ts";
import { observePage, type RuleObservation } from "../lib/observations.ts";
import type { Manifest, RouteStateRecord } from "../lib/types.ts";
import type { Renderer } from "./render.ts";

export interface PatrolResult {
  routeId: string;
  visit: "Observed" | "Blocked" | "Error" | "Unavailable";
  reason?: string;
  observations: RuleObservation[];
  /** "rendered" when checks ran on the browser-rendered DOM, "http" for the raw body. */
  source?: "rendered" | "http";
  /** Text of the first <h1>, used to tell route states apart. */
  mainHeading?: string;
}

export interface PatrolOptions {
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
  /** When given, checks run on the rendered DOM instead of the raw HTTP body. */
  renderer?: Renderer | null;
}

/**
 * Text of the first <h1>, found with index scans rather than a backtracking regex.
 * @param {string} html Page HTML.
 * @returns {string | undefined} Heading text without tags, or undefined.
 */
export function firstHeading(html: string): string | undefined {
  const lower = html.toLowerCase();
  let start = lower.indexOf("<h1");
  while (start >= 0 && !/[\s>]/.test(lower[start + 3] ?? "")) start = lower.indexOf("<h1", start + 3);
  if (start < 0) return undefined;
  const open = lower.indexOf(">", start);
  const close = lower.indexOf("</h1>", open);
  if (open < 0 || close < 0) return undefined;
  let text = "";
  let inTag = false;
  for (const ch of html.slice(open + 1, close)) {
    if (ch === "<") inTag = true;
    else if (ch === ">") inTag = false;
    else if (!inTag) text += ch;
  }
  return text.trim() || undefined;
}

/**
 * Run the deterministic checks on one page and package the result.
 * @param {string} routeId Route state id.
 * @param {number} status HTTP status.
 * @param {string} html Page HTML (rendered or raw).
 * @param {"rendered" | "http"} source Which HTML the checks saw.
 * @returns {PatrolResult} Observations for the route.
 */
function observe(routeId: string, status: number, html: string, source: "rendered" | "http"): PatrolResult {
  const ok = status >= 200 && status < 400;
  const heading = firstHeading(html);
  return {
    routeId,
    visit: ok ? "Observed" : "Error",
    reason: ok ? undefined : `HTTP ${status}`,
    source,
    mainHeading: heading || undefined,
    observations: observePage({
      html,
      status,
      title: /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? null,
      lang: /<html\b[^>]*\blang\s*=\s*"([^"]*)"/i.exec(html)?.[1] ?? null,
    }),
  };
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

  if (options.renderer) {
    try {
      const page = await options.renderer.render(url, options.timeoutMs ?? 15_000);
      return observe(route.id, page.status, page.html, "rendered");
    } catch {
      return { routeId: route.id, visit: "Unavailable", reason: "Target did not render in time.", observations: [], source: "rendered" };
    }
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
    return observe(route.id, res.status, await res.text(), "http");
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
