# Cue

**Status: implemented.** Cue is a local-first route-state accessibility patrol built for Night Shift. The G9 planning baseline was approved on 2026-12-17 (Africa/Lagos) and the app, Omega workflow, Night Shift driver and test suite now live in this repository alongside the four core specifications. The three section-background JPGs, transparent foreground PNG, transparent black-symbol logo, and symbol-only favicon are all in Cue GitHub `assets/`; their exact paths and roles are recorded in `FRONTEND_SPEC.md`.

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
pnpm nightshift # six-hour unattended night shift on loopback
```

Status: the core workflow is implemented and `pnpm test` passes 30 tests in 8 files, including a real pull-the-plug recovery test. The Tauri Linux shell builds and launches. The SonarQube project `dr4ken-soul_Cue` is public with gate OK, and the deployed app at https://cue-nightshift.vercel.app verifies the Groq provider and Sonar gate at `/api/provider` and `/api/sonar-status`. The six-hour unattended night shift (`pnpm nightshift`) ran for 6 h 02 min (02:36:05Z to 08:38:34Z) with 72 cycles and 360 route patrols; 15 of 19 Omega runs and all 24 Tirion attempts failed on Groq free-tier limits. The run's evidence is in `evidence/nightshift/run-20261223023604-faa7/`.

Windows: the `Windows build` GitHub Actions workflow builds the native x64 MSI and NSIS installers and passes all 30 tests on Windows Server 2025; download them from the run's `cue-windows-x64` artifact. Tirion: the six-hour run's 24 repair attempts failed because Tirion was launched from the repository root and exceeded Groq's free-tier token cap. Repairs now run in a scoped workspace and complete, though no Tirion candidate has passed review yet.

Outstanding: a Windows 11 launch and capture, a Tirion candidate that passes tests and the Sonar gate, and a live pull-the-plug capture of the running app. The demo video and submission were completed on 2026-12-23.


## What the agents do

Cue runs an overnight accessibility patrol on an approved list of web routes.

- **Scout** visits each route in the manifest (only allowlisted origins) and records what it observes.
- **Triage** turns failing checks into small, file-scoped work items and writes a short note with the Groq model (or a local note when the model is unavailable). It also imports open SonarQube issues.
- **Verifier-Reporter** checks each result, saves a durable checkpoint after every route and writes the Morning Report.
- **Omega** coordinates this team (`omega.agent.json`). It hands each work item to **Tirion**, which proposes the repair in a scoped temporary workspace. A change counts as verified only after tests and the SonarQube quality gate pass, and nothing is merged automatically.
- **Pull the plug:** after a restart, Cue checks that the run ID and manifest hash match the last checkpoint, then continues from the next unfinished route without repeating completed work (`tests/recovery.test.ts`).

## How to run the agents

```bash
pnpm install
cp .env.example .env   # add GROQ_API_KEY, SONAR_TOKEN, SONAR_ORG, SONAR_PROJECT_KEY
pnpm build             # the patrol target is Cue's own built app on loopback
pnpm nightshift        # six-hour unattended night shift; logs go to ~/.cue/runs/<run-id>/ (or $CUE_DATA_DIR/runs/)
```

The six-hour run's log is in [`runs/run-20261223023604-faa7/`](runs/run-20261223023604-faa7/).

## AI tools used besides Tirion

- **Omega** (`@future-agi/omega`): agent runtime for the Scout, Triage and Verifier-Reporter team.
- **Groq** `openai/gpt-oss-120b`: model behind triage notes, Omega runs and Tirion repairs.
- **Claude Code** (Anthropic): documentation updates, the Windows CI workflow, Sonar fixes, the scoped Tirion workspace and the demo video assembly.

## Selected planning defaults

- Local-first Tauri 2 Windows desktop app with React/TypeScript and a local Node.js Omega worker.
- Primary task: overnight route-state accessibility triage for a developer/QA owner. The first dogfood target is Cue's newly authored UI on loopback, using an explicit versioned manifest and read-only setup actions.
- Omega coordinates Scout/Triage/Verifier-Reporter work; Tirion writes every code change; tests and the unchanged SonarQube gate must pass before a candidate is verified. No automatic push/merge to protected main.
- MIT is the selected OSS license. Windows 11 x64 24H2+ is the primary intended target; Windows 10 x64 22H2 is compatibility-only, not a security-support promise.
- Detailed visual, state, storage, evidence, and accessibility defaults are recorded in `FRONTEND_SPEC.md` and `APP_BLUEPRINT.md`. G9 approves the documents as a planning baseline; it is not implementation evidence or proof that every default was individually user-directed.
- **Section backgrounds:** `assets/cue-hero-bg.jpg` (Welcome/Hero), `assets/cue-route-patrol-story.jpg` (Route/Patrol), and `assets/cue-evidence-audit-bg.jpg` (Evidence/Audit). **Foreground:** `assets/cue-evidence-audit-foreground.png`, a separate transparent Evidence/Audit folder cutout. **Brand:** use `assets/cue-logo.png` directly as the transparent black primary-header symbol; `assets/cue-favicon.png` is the symbol-only browser favicon on its baked-in warm-paper tile. If Tauri/Windows requires native app-icon size/format variants, the delegated technical choice—not a separate user-confirmed brand decision—is to export those variants from the existing square favicon artwork, preserving its symbol and tile without adding another background or redrawing the mark. Browse all six files in the [Cue GitHub assets directory](https://github.com/dr4ken-soul/Cue/tree/main/assets); implementation paths and usage rules are in `FRONTEND_SPEC.md`.

## Gates and event timing

G0–G9 are **design/specification review gates**. AC-01–AC-07 are **event/project acceptance requirements**, and their current status is in `CLAUDE.md`. G9 records the user's explicit approval, dated **2026-12-17 (Africa/Lagos)**, of `CLAUDE.md`, `APP_BLUEPRINT.md`, `BUILD_GUIDE.md`, and `FRONTEND_SPEC.md` as the planning baseline; `README.md` is only an index. Approval does not reopen delegated choices; implementation was authorised separately. AC-06 covers the required ≤3-minute demo; AC-07 includes the complete submission and mandatory feedback form. A native still, if used, is supporting evidence, not a separate official rule.

The official Night Shift rules and schedule were rechecked on **2026-12-17 (Africa/Lagos)**. Hacking runs Dec 17–23, 2026 (IST); the submission close is **Wed Dec 23, 11:59 PM IST = 7:29 PM WAT (Africa/Lagos)**. Recheck the official countdown before submission:

- [Official rules](https://www.wemakedevs.org/hackathons/nightshift/rules)
- [Official schedule](https://www.wemakedevs.org/hackathons/nightshift/schedule)

## Authorization boundary

Implementation, the Groq provider, the Sonar project, the Vercel deployment and pushes to `main` are authorised. The Windows CI build is authorised. The demo video and submission were authorised and completed on 2026-12-23. Public posts still need separate authorisation.

A temporary prototype was removed and must not be reused as contest code, test evidence, or a screenshot source. See `CLAUDE.md` for the full historical and privacy record.
