# Cue — planning workspace

**Status: G9 planning baseline approved on 2026-12-17 (Africa/Lagos). Latest edits are documentation-only. Implementation remains unauthorized.** This worktree contains five root Markdown files: this index and four core planning specifications. It contains no Cue app, implementation test suite, native build, accepted demo, or event evidence. No app-source/planning-doc commit, push, merge, local Sonar project, or publication has been made from this worktree. The three section-background JPGs, transparent foreground PNG, transparent black-symbol logo, and symbol-only favicon are all in Cue GitHub `assets/`; their exact paths and roles are recorded in `FRONTEND_SPEC.md`.

## Core planning documents

- [`CLAUDE.md`](CLAUDE.md) — authority and action boundaries, delegated decisions, canonical G0–G9 design/spec ledger, and AC-01–AC-07 event ledger.
- [`APP_BLUEPRINT.md`](APP_BLUEPRINT.md) — product boundary, selected architecture/workflow, agent roles, local data contracts, integrations, privacy, and implementation dependencies.
- [`BUILD_GUIDE.md`](BUILD_GUIDE.md) — official scorecard alignment, exact event cutoff, phases, Windows strategy, verification plan, evidence rules, and test matrix.
- [`FRONTEND_SPEC.md`](FRONTEND_SPEC.md) — selected surfaces, copy, state labels, interaction/privacy defaults, visual system, responsive behavior, and accessibility contract.

## Implementation

The app lives in this repository alongside the planning documents:

```text
src/            React/TypeScript UI, domain logic (lib/), patrol engine, Omega workflow
server/         local API worker (omega-cli.ts)
tests/          unit, workflow and pull-the-plug recovery tests
src-tauri/      Tauri 2 host (Windows target)
```

Requires Node.js 22.18+ and pnpm.

```bash
pnpm install
pnpm dev        # UI on http://localhost:1420
pnpm omega      # local API on http://127.0.0.1:8787
pnpm test       # vitest
pnpm build      # production web build
```

Status: the core workflow is implemented and tested on Linux. The Tauri Linux shell builds and launches; the Tauri Windows shell requires an authorized Windows host. Tirion and Omega are installed locally; the SonarQube project `dr4ken-soul_Cue` is public with gate status OK, and the deployed app verifies the Groq provider and Sonar gate live at `/api/provider` and `/api/sonar-status`. The six-hour unattended run, pull-the-plug recovery, native Windows capture and demo remain open per `BUILD_GUIDE.md`.


## Selected planning defaults

- Local-first Tauri 2 Windows desktop app with React/TypeScript and a local Node.js Omega worker.
- Primary task: overnight route-state accessibility triage for a developer/QA owner. The first dogfood target is Cue's newly authored UI on loopback, using an explicit versioned manifest and read-only setup actions.
- Omega coordinates Scout/Triage/Verifier-Reporter work; Tirion writes every code change; tests and the unchanged SonarQube gate must pass before a candidate is verified. No automatic push/merge to protected main.
- MIT is the selected OSS license. Windows 11 x64 24H2+ is the primary intended target; Windows 10 x64 22H2 is compatibility-only, not a security-support promise.
- Detailed visual, state, storage, evidence, and accessibility defaults are recorded in `FRONTEND_SPEC.md` and `APP_BLUEPRINT.md`. G9 approves the documents as a planning baseline; it is not implementation evidence or proof that every default was individually user-directed.
- **Section backgrounds:** `assets/cue-hero-bg.jpg` (Welcome/Hero), `assets/cue-route-patrol-story.jpg` (Route/Patrol), and `assets/cue-evidence-audit-bg.jpg` (Evidence/Audit). **Foreground:** `assets/cue-evidence-audit-foreground.png`, a separate transparent Evidence/Audit folder cutout. **Brand:** use `assets/cue-logo.png` directly as the transparent black primary-header symbol; `assets/cue-favicon.png` is the symbol-only browser favicon on its baked-in warm-paper tile. If Tauri/Windows requires native app-icon size/format variants, the delegated technical choice—not a separate user-confirmed brand decision—is to export those variants from the existing square favicon artwork, preserving its symbol and tile without adding another background or redrawing the mark. Browse all six files in the [Cue GitHub assets directory](https://github.com/dr4ken-soul/Cue/tree/main/assets); implementation paths and usage rules are in `FRONTEND_SPEC.md`.

## Gates and event timing

G0–G9 are **design/specification review gates**. AC-01–AC-07 are **event/project acceptance requirements**. Neither set is evidence that the app, integration, run, recovery test, or submission exists. G9 records the user's explicit approval, dated **2026-12-17 (Africa/Lagos)**, of `CLAUDE.md`, `APP_BLUEPRINT.md`, `BUILD_GUIDE.md`, and `FRONTEND_SPEC.md` as the planning baseline; `README.md` is only an index. Approval does not reopen delegated choices or authorize implementation or external actions. The current asset and design updates are documentation-only changes requested by the user, not implementation authorization. AC-06 covers the required ≤3-minute demo; AC-07 includes the complete submission and mandatory feedback form. A native still, if used, is supporting evidence—not a separate official rule.

The official Night Shift rules and schedule were rechecked on **2026-12-17 (Africa/Lagos)**. Hacking runs Dec 17–23, 2026 (IST); the submission close is **Wed Dec 23, 11:59 PM IST = 7:29 PM WAT (Africa/Lagos)**. Recheck the official countdown before submission:

- [Official rules](https://www.wemakedevs.org/hackathons/nightshift/rules)
- [Official schedule](https://www.wemakedevs.org/hackathons/nightshift/schedule)

## Authorization boundary

The current authorization remains **planning Markdown only**. No code, package installation, build/test/preview, Tirion/Omega/model call, Windows session, service connection, Sonar analysis, data transfer, repository mutation, commit, push, merge, public post, or submission is authorized. Review and explicit G9 approval do not by themselves grant implementation, provider, upload, repository, or publication permission.

A temporary prototype was removed and must not be reused as contest code, test evidence, or a screenshot source. See `CLAUDE.md` for the full historical and privacy record.
