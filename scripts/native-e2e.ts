/**
 * Native end-to-end check of the installed Cue desktop app on Windows.
 *
 * The workflow starts cue.exe with WebView2 remote debugging on port 9222.
 * This script attaches Playwright to that real WebView2 window (it does not
 * start a browser of its own), walks every primary surface through the app's
 * own navigation, checks each surface renders exactly one matching <h1>,
 * runs axe-core inside the native webview and saves a screenshot per surface.
 *
 * Usage: node scripts/native-e2e.ts   (writes to ./native-evidence)
 */
import { chromium } from "playwright";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { release, version } from "node:os";

// Fixed output folder (relative to the working directory); no path comes from the command line.
const outDir = "native-evidence";
const surfaces = [
  { nav: "Overview", heading: "Follow the route states, not just the first page." },
  { nav: "Setup", heading: "Setup and manifest review" },
  { nav: "Night Shift", heading: "Night Shift" },
  { nav: "Evidence Folio", heading: "Evidence Folio / Morning Report" },
];

/**
 * Wait until WebView2's debugging endpoint answers.
 * @param {number} timeoutMs How long to wait.
 * @returns {Promise<void>}
 */
async function waitForDebugger(timeoutMs: number): Promise<void> {
  const end = Date.now() + timeoutMs;
  while (Date.now() < end) {
    try {
      const res = await fetch("http://127.0.0.1:9222/json/version");
      if (res.ok) return;
    } catch {
      // Not up yet.
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error("WebView2 debugging endpoint did not open: the app window did not start.");
}

/**
 * Attach to the running app, check every surface and write the evidence.
 * @returns {Promise<void>}
 */
async function main(): Promise<void> {
  mkdirSync(outDir, { recursive: true });
  await waitForDebugger(90_000);
  const browser = await chromium.connectOverCDP("http://127.0.0.1:9222");
  const page = browser.contexts()[0]?.pages()[0];
  if (!page) throw new Error("No page found in the Cue WebView2 window.");
  await page.waitForSelector("h1", { timeout: 30_000 });
  const axeSource = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");

  const results = [];
  let failed = 0;
  for (const s of surfaces) {
    await page.getByRole("navigation", { name: "Primary" }).getByRole("button", { name: s.nav, exact: true }).click();
    await page.waitForFunction((h) => document.querySelector("h1")?.textContent?.trim() === h, s.heading, { timeout: 10_000 });
    const h1s = await page.locator("h1").allTextContents();
    await page.addScriptTag({ content: axeSource });
    const axe = await page.evaluate(async () => {
      const r = await (window as unknown as { axe: { run: () => Promise<{ violations: Array<{ id: string; impact: string; nodes: unknown[] }> }> } }).axe.run();
      return r.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length }));
    });
    const file = `${s.nav.toLowerCase().replace(/\s+/g, "-")}.png`;
    await page.screenshot({ path: join(outDir, file) });
    const ok = h1s.length === 1 && h1s[0].trim() === s.heading;
    if (!ok) failed += 1;
    results.push({ surface: s.nav, url: page.url(), h1s, ok, axeViolations: axe, screenshot: file });
    console.log(`${ok ? "PASS" : "FAIL"} ${s.nav}: h1=${JSON.stringify(h1s)} axe=${axe.length} violation type(s)`);
  }

  const report = {
    at: new Date().toISOString(),
    host: { platform: process.platform, arch: process.arch, release: release(), version: version() },
    userAgent: await page.evaluate(() => navigator.userAgent),
    results,
  };
  writeFileSync(join(outDir, "native-e2e.json"), JSON.stringify(report, null, 2) + "\n");
  await browser.close().catch(() => undefined);
  if (failed > 0) throw new Error(`${failed} surface(s) failed the native check.`);
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});
