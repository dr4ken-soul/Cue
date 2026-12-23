/**
 * Rendered-page capture for the patrol.
 *
 * Single-page apps build their headings and controls with JavaScript, so the
 * raw HTTP body does not show what a user or screen reader meets. A renderer
 * loads the approved URL in headless Chromium (read-only: no clicks, no form
 * input), waits for the network to settle and returns the rendered DOM.
 * When Playwright or its browser is unavailable, createRenderer returns null
 * and the patrol falls back to the raw HTTP body, saying so in its result.
 */

export interface RenderedPage {
  status: number;
  html: string;
}

export interface Renderer {
  render(url: string, timeoutMs: number): Promise<RenderedPage>;
  close(): Promise<void>;
}

/**
 * Start one headless browser that the patrol reuses for every route.
 * @returns {Promise<Renderer | null>} A renderer, or null when Playwright cannot start.
 */
export async function createRenderer(): Promise<Renderer | null> {
  try {
    const { chromium } = await import("playwright");
    const { existsSync } = await import("node:fs");
    // CUE_CHROMIUM or a preinstalled system Chromium wins; otherwise Playwright's own browser.
    const executablePath = [process.env.CUE_CHROMIUM, "/opt/pw-browsers/chromium"].find((p) => p && existsSync(p));
    const browser = await chromium.launch(executablePath ? { executablePath } : {});
    return {
      /**
       * Load one URL and return the rendered DOM.
       * @param {string} url Approved, already-resolved route URL.
       * @param {number} timeoutMs Navigation timeout.
       * @returns {Promise<RenderedPage>} HTTP status and rendered HTML.
       */
      async render(url: string, timeoutMs: number): Promise<RenderedPage> {
        const page = await browser.newPage();
        try {
          const response = await page.goto(url, { waitUntil: "networkidle", timeout: timeoutMs });
          return { status: response?.status() ?? 0, html: await page.content() };
        } finally {
          await page.close();
        }
      },
      /**
       * Close the shared browser.
       * @returns {Promise<void>}
       */
      async close(): Promise<void> {
        await browser.close();
      },
    };
  } catch {
    return null;
  }
}
