# Accessibility and x64 Windows evidence (2026-12-23)

**Keyboard-only and axe check** (`scripts/a11y-check.ts`, run on Linux against the built app in Chromium): every manifest route has 0 axe-core WCAG 2.0 to 2.2 A/AA violations, every control is reached with Tab alone, every focused control draws a visible focus ring and there is no keyboard trap. The Setup, Night Shift, Evidence Folio and Overview screens were opened with Tab and Enter only, and each showed exactly one correct `<h1>`. Full results: `a11y-report.json`.

**x64 Windows native check** (GitHub Actions run 51429329611, job `windows-x64-native`, `windows-latest`): Windows Server 2025 Datacenter build 26100, 64-bit, the Windows 11 24H2 code base (`windows-x64-os.txt`). The x64 NSIS build was installed silently and ran natively, with no emulation, and the UI Automation check passed on 4/4 surfaces (`windows-x64-uia.txt`).

**NVDA screen reader** (same job, NVDA driven by Guidepup through `scripts/screen-reader.ts`): `nvda-transcript.txt` is exactly what NVDA spoke as it read the app and moved through it with Tab, Enter and the `1` heading key. 6 of 6 checks passed (`nvda-checks.txt`): the Primary navigation landmark, the button names and each screen's level-1 heading were all announced.

These checks are automated. NVDA was run on Windows Server, not on a Windows 11 desktop, and no person has listened with NVDA, Narrator or JAWS yet. Windows 10 is not tested: GitHub has no Windows 10 runners.
