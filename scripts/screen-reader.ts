/**
 * Screen reader check of the installed Cue desktop app with NVDA on Windows.
 *
 * The workflow installs NVDA (through @guidepup/setup), installs and launches
 * cue.exe and brings its window to the front. This script starts NVDA,
 * moves through the app the way a screen reader user would (reading in
 * browse mode, Tab between controls, Enter to activate, "1" to jump to the
 * level-1 heading) and saves every phrase NVDA spoke. It then checks that the
 * landmarks, button names and screen headings were actually announced.
 *
 * Usage (Windows only): node scripts/screen-reader.ts  (writes native-evidence/nvda-*.txt)
 */
import { nvda } from "@guidepup/guidepup";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const OUT = "native-evidence";
const screens = [
  { nav: "Setup", heading: "Setup and manifest review" },
  { nav: "Night Shift", heading: "Night Shift" },
  { nav: "Evidence Folio", heading: "Evidence Folio" },
];

/**
 * Wait a moment so NVDA finishes speaking.
 * @param {number} ms Milliseconds.
 * @returns {Promise<void>}
 */
function pause(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

/**
 * Press Tab until NVDA announces the given button, within a limit.
 * @param {string} name Button name.
 * @returns {Promise<boolean>} True when NVDA announced it.
 */
async function tabTo(name: string): Promise<boolean> {
  for (let i = 0; i < 25; i += 1) {
    await nvda.press("Tab");
    await pause(400);
    const said = (await nvda.lastSpokenPhrase()).toLowerCase();
    if (said.includes(name.toLowerCase()) && said.includes("button")) return true;
  }
  return false;
}

/**
 * Listen through the app with NVDA and check what it said.
 * @returns {Promise<void>}
 */
async function main(): Promise<void> {
  mkdirSync(OUT, { recursive: true });
  await nvda.start();
  const checks: Array<{ check: string; ok: boolean }> = [];
  try {
    await pause(3000);
    // Read the start of the Overview screen in browse mode.
    await nvda.press("Control+Home");
    for (let i = 0; i < 20; i += 1) await nvda.next();
    const overview = (await nvda.spokenPhraseLog()).join(" | ").toLowerCase();
    checks.push({ check: "Primary navigation landmark announced", ok: overview.includes("primary") && overview.includes("navigation") });
    checks.push({ check: "Navigation buttons announced by name", ok: ["overview", "setup", "night shift", "evidence folio"].every((n) => overview.includes(n)) && overview.includes("button") });
    checks.push({ check: "Overview heading announced as level 1", ok: overview.includes("follow the route states") && overview.includes("heading") });

    // Keyboard and screen reader together: Tab to each button, Enter, jump to the level-1 heading.
    await nvda.press("Control+Home");
    for (const s of screens) {
      const reached = await tabTo(s.nav);
      if (reached) {
        await nvda.press("Enter");
        await pause(1200);
        await nvda.press("Control+Home");
        await pause(500);
        await nvda.press("1");
        await pause(1200);
      }
      const said = (await nvda.lastSpokenPhrase()).toLowerCase();
      checks.push({ check: `Tab to "${s.nav}", Enter, then "1" announces "${s.heading}" as heading level 1`, ok: reached && said.includes(s.heading.toLowerCase()) && said.includes("heading") });
    }
  } finally {
    const log = await nvda.spokenPhraseLog();
    writeFileSync(join(OUT, "nvda-transcript.txt"), log.map((p, i) => `${String(i + 1).padStart(3, "0")}  ${p}`).join("\n") + "\n");
    await nvda.stop();
  }
  const summary = checks.map((c) => `${c.ok ? "PASS" : "FAIL"} ${c.check}`).join("\n");
  writeFileSync(join(OUT, "nvda-checks.txt"), summary + "\n");
  console.log(summary);
  if (checks.some((c) => !c.ok)) process.exitCode = 1;
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});
