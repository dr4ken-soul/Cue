/**
 * Deterministic route-state accessibility observations.
 * These are rule-based facts about a page, not a WCAG verdict
 * (APP_BLUEPRINT.md 2.2: automation is evidence for human review).
 */

export interface PageSnapshot {
  /** Page as the node serves it, already restricted to the approved origin. */
  html: string;
  status: number;
  title: string | null;
  lang: string | null;
}

export interface RuleObservation {
  check: string;
  result: "pass" | "fail" | "inconclusive";
  detail: string;
}

export function observePage(snapshot: PageSnapshot): RuleObservation[] {
  const out: RuleObservation[] = [];

  out.push(
    snapshot.status >= 200 && snapshot.status < 400
      ? { check: "http-status", result: "pass", detail: `HTTP ${snapshot.status}` }
      : { check: "http-status", result: "fail", detail: `HTTP ${snapshot.status}` },
  );

  out.push(
    snapshot.title && snapshot.title.trim().length > 0
      ? { check: "document-title", result: "pass", detail: `Title: ${snapshot.title.trim()}` }
      : { check: "document-title", result: "fail", detail: "Page has no non-empty <title>." },
  );

  out.push(
    snapshot.lang && snapshot.lang.trim().length > 0
      ? { check: "lang-attribute", result: "pass", detail: `lang="${snapshot.lang.trim()}"` }
      : { check: "lang-attribute", result: "fail", detail: "<html> has no lang attribute." },
  );

  const h1Count = (snapshot.html.match(/<h1[\s>]/gi) ?? []).length;
  out.push(
    h1Count === 1
      ? { check: "single-h1", result: "pass", detail: "Exactly one <h1>." }
      : { check: "single-h1", result: h1Count === 0 ? "fail" : "inconclusive", detail: `Found ${h1Count} <h1> elements.` },
  );

  const imgs = snapshot.html.match(/<img\b[^>]*>/gi) ?? [];
  const missingAlt = imgs.filter((tag) => !/\balt\s*=/.test(tag)).length;
  out.push(
    missingAlt === 0
      ? { check: "img-alt", result: "pass", detail: `${imgs.length} image(s), all with alt.` }
      : { check: "img-alt", result: "fail", detail: `${missingAlt} of ${imgs.length} image(s) missing alt.` },
  );

  const buttons = snapshot.html.match(/<button\b[^>]*>(?:\s*)<\/button>/gi) ?? [];
  out.push(
    buttons.length === 0
      ? { check: "empty-button", result: "pass", detail: "No empty buttons." }
      : { check: "empty-button", result: "fail", detail: `${buttons.length} button(s) with no text content.` },
  );

  return out;
}
