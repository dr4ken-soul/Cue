/**
 * Keyboard-only and automated accessibility check of the built Cue app.
 *
 * For every manifest route it loads the built app in headless Chromium and:
 *  - runs axe-core (WCAG 2.0/2.1/2.2 A and AA rules) and records violations;
 *  - walks the page with the Tab key only, recording each focused element,
 *    whether a visible focus indicator is drawn, and whether focus escapes
 *    (no keyboard trap);
 *  - checks every focusable control on the page was reached by Tab.
 * It then completes the core flow with the keyboard alone: Tab to each
 * Primary navigation button, press Enter, and confirm the screen's <h1>.
 *
 * This is automated evidence, not a substitute for a person listening with a
 * screen reader. Usage: node scripts/a11y-check.ts  (writes evidence/accessibility/)
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { chromium, type Page } from "playwright";
import { existsSync } from "node:fs";
import { serveBuild } from "../src/patrol/static-server.ts";

const PORT = 4190;
const ORIGIN = `http://127.0.0.1:${PORT}`;
const OUT = join("evidence", "accessibility");
const manifest = JSON.parse(readFileSync("scripts/manifest.live.json", "utf8")) as { routeStates: Array<{ id: string; label: string; path: string }> };
const axeSource = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
const flow = [
  { nav: "Setup", heading: "Setup and manifest review" },
  { nav: "Night Shift", heading: "Night Shift" },
  { nav: "Evidence Folio", heading: "Evidence Folio / Morning Report" },
  { nav: "Overview", heading: "Follow the route states, not just the first page." },
];

interface FocusStop {
  tag: string;
  name: string;
  visibleIndicator: boolean;
}

/**
 * Describe the focused element and whether a focus indicator is drawn.
 * @param {Page} page Page under test.
 * @returns {Promise<FocusStop | null>} The focused element, or null when focus is on the body.
 */
async function focused(page: Page): Promise<FocusStop | null> {
  return page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null;
    if (!el || el === document.body) return null;
    const s = getComputedStyle(el);
    const outline = s.outlineStyle !== "none" && Number.parseFloat(s.outlineWidth) > 0;
    const ring = s.boxShadow !== "none";
    const name = (el.getAttribute("aria-label") ?? el.textContent ?? el.getAttribute("placeholder") ?? "").trim().slice(0, 60);
    return { tag: el.tagName.toLowerCase(), name, visibleIndicator: outline || ring };
  });
}

/**
 * Run axe-core on the page with the WCAG A and AA rule tags.
 * @param {Page} page Page under test.
 * @returns {Promise<Array<{ id: string; impact: string | null; nodes: number; help: string }>>} Violations.
 */
async function axe(page: Page): Promise<Array<{ id: string; impact: string | null; nodes: number; help: string }>> {
  await page.addScriptTag({ content: axeSource });
  return page.evaluate(async () => {
    const w = window as unknown as { axe: { run: (c: unknown, o: unknown) => Promise<{ violations: Array<{ id: string; impact: string | null; nodes: unknown[]; help: string }> }> } };
    const r = await w.axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] } });
    return r.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, help: v.help }));
  });
}

/**
 * Tab through the page until focus returns to the start, with a safety cap.
 * @param {Page} page Page under test.
 * @returns {Promise<{ stops: FocusStop[]; trapped: boolean; focusable: number }>} Focus path.
 */
async function tabWalk(page: Page): Promise<{ stops: FocusStop[]; trapped: boolean; focusable: number }> {
  const focusable = await page.evaluate(
    () =>
      [...document.querySelectorAll<HTMLElement>("a[href],button,input,select,textarea,[tabindex]")].filter(
        (e) => !e.hasAttribute("disabled") && e.tabIndex >= 0 && e.offsetParent !== null,
      ).length,
  );
  const stops: FocusStop[] = [];
  for (let i = 0; i < focusable + 3; i += 1) {
    await page.keyboard.press("Tab");
    const f = await focused(page);
    if (!f) break;
    if (stops.length > 0 && f.name === stops[0].name && f.tag === stops[0].tag) break;
    stops.push(f);
  }
  const trapped = stops.length >= focusable + 3;
  return { stops, trapped, focusable };
}

/**
 * Check every route, then the keyboard-only navigation flow, and write the evidence.
 * @returns {Promise<void>}
 */
async function main(): Promise<void> {
  mkdirSync(OUT, { recursive: true });
  const server = await serveBuild(join(process.cwd(), "dist"), PORT);
  if (!server) throw new Error(`Port ${PORT} is busy.`);
  const executablePath = [process.env.CUE_CHROMIUM, "/opt/pw-browsers/chromium"].find((p) => p && existsSync(p));
  const browser = await chromium.launch(executablePath ? { executablePath } : {});
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const routes = [];
  let problems = 0;
  try {
    for (const r of manifest.routeStates) {
      await page.goto(ORIGIN + r.path, { waitUntil: "networkidle" });
      const violations = await axe(page);
      const walk = await tabWalk(page);
      const noIndicator = walk.stops.filter((s) => !s.visibleIndicator);
      const unreached = walk.focusable - walk.stops.length;
      const ok = violations.length === 0 && !walk.trapped && noIndicator.length === 0 && unreached <= 0;
      if (!ok) problems += 1;
      routes.push({ route: r.path, ok, axeViolations: violations, tabStops: walk.stops, focusable: walk.focusable, unreached, trapped: walk.trapped, withoutVisibleFocus: noIndicator });
      console.log(`${ok ? "PASS" : "FAIL"} ${r.path}: axe ${violations.length} violation(s), ${walk.stops.length}/${walk.focusable} controls reached by Tab, ${noIndicator.length} without a visible focus ring, trapped=${walk.trapped}`);
    }

    // Keyboard-only core flow: Tab to a navigation button, press Enter, check the screen.
    await page.goto(ORIGIN + "/", { waitUntil: "networkidle" });
    const flowResults = [];
    for (const step of flow) {
      let reached = false;
      for (let i = 0; i < 40 && !reached; i += 1) {
        await page.keyboard.press("Tab");
        const f = await focused(page);
        reached = f?.tag === "button" && f.name === step.nav;
      }
      if (reached) await page.keyboard.press("Enter");
      const h1 = (await page.locator("h1").allTextContents()).map((t) => t.trim());
      const ok = reached && h1.length === 1 && h1[0] === step.heading && new URL(page.url()).pathname !== "";
      if (!ok) problems += 1;
      flowResults.push({ step: `Tab to "${step.nav}" and press Enter`, reached, h1, url: page.url(), ok });
      console.log(`${ok ? "PASS" : "FAIL"} keyboard flow: ${step.nav} -> h1=${JSON.stringify(h1)} url=${new URL(page.url()).pathname}`);
    }

    const report = { at: new Date().toISOString(), browser: browser.version(), routes, keyboardFlow: flowResults };
    writeFileSync(join(OUT, "a11y-report.json"), JSON.stringify(report, null, 2) + "\n");
  } finally {
    await browser.close();
    server.close();
  }
  if (problems > 0) {
    console.error(`${problems} check(s) failed.`);
    process.exitCode = 1;
  }
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});
