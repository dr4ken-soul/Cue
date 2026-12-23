# Cue — Build, Verification, and Night Shift Submission Guide

> **G9 PLANNING BASELINE APPROVED; IMPLEMENTATION BUILT.** The user later authorised implementation, the Groq provider, the Sonar project, pushes to `main` and closing the remaining gaps. This guide now tracks real evidence; event acceptance items are not passed merely because they are documented, and the demo video and submission were completed on 2026-12-23.

## 1. Purpose and evidence rules

This guide aligns Cue's implementation and verification plan to the **Night Shift** challenge and its published scorecard. The official rules and schedule were rechecked on **2026-12-17 (Africa/Lagos)**: hacking runs Dec 17–23, 2026 (IST); code, agents, and the SonarQube project must be created during the event. The published close is **Wed Dec 23, 11:59 PM IST = 7:29 PM WAT (Africa/Lagos)**. Planning may happen beforehand. Re-check the official page/countdown before submitting; the local date does not change authorization or privacy boundaries.

`APP_BLUEPRINT.md` owns product/architecture/data boundaries; `FRONTEND_SPEC.md` owns UI behavior; `CLAUDE.md` owns the canonical choices, authority, gate statuses, and hard guardrails.

### Status vocabulary

- **Not started** — no implementation or evidence exists.
- **In progress** — work is underway but the criterion is not passed.
- **Blocked** — a named resource, permission, external decision, or test is missing; this does not mean the user failed to answer.
- **Needs review** — evidence exists but has not been accepted.
- **Passed** — the exact criterion has been met for the artifact, platform, version, configuration, and conditions recorded.
- **Failed** — criterion not met; keep the first result, explain why, remediate, and retest.
- **Not applicable** — justified in writing and explicitly accepted by the user/event; do not use it to hide a requirement.

A research result, draft, static mock, test from a deleted prototype, empty/idle log, or run on a different artifact is not Cue acceptance evidence.

## 2. Authorization and change control

### Current authorization

- Authorised: app code, installs, Tirion and Omega execution, the Groq provider, builds, tests, local preview, the Sonar project and scans, the Vercel deployment, the Windows CI build, commits and pushes to `origin/main`.
- Done with authorisation on 2026-12-23: the demo video, feedback form and submission. Not authorised: public posts.
- Observed 2026-12-23: the Cue app, Omega workflow, Night Shift driver and test suite exist in this repository; `pnpm test` passes 35 tests in 10 files and `pnpm build` succeeds. The GitHub `assets/` directory contains three section-background JPGs, a transparent Evidence/Audit foreground PNG, a transparent black-symbol logo PNG, and a symbol-only favicon PNG; exact paths and use are mapped in `FRONTEND_SPEC.md`.
- A temporary unauthorized prototype was created and removed. It is not contest evidence and must not be reused. Any pre-event code would raise an eligibility concern under the published no-recycled-project rule; if uncertain, ask the event organizers before submission.
- `pnpm dev` serves the UI on port 1420 for local development.

### Separate permission checkpoints

Before implementation, get explicit approval for the exact files/phase and whether installation, builds, tests, preview, Tirion/model calls, and a Windows session are included. Before every external service action, disclose the service, exact payload, retention, telemetry, permissions, cost, and failure behavior, then get separate approval. Repository creation/use, commit, push, merge, Sonar scan, feedback-form submission, and social posts also need action-specific approval.

The user's delegation to choose a planning default is not an implementation, upload, or publication grant. The project must be built with Tirion during the event, so actual code-generation should use Tirion; before a remote model sees any code/context, obtain the separate payload approval required by `CLAUDE.md`.

## 3. Canonical design/spec gate register G0–G9

These gate names match the canonical ledger in `CLAUDE.md`. They are **design/specification gates**, not event runtime/quality acceptance tests. G0–G8 choices and contracts are documented; G9 records the user's consolidated approval of the four core files as the planning baseline, not a request to reselect delegated defaults. The README is only an index. Implementation and the services in `CLAUDE.md` §7 were authorised separately.

| Gate | Planning record | Separate implementation or evidence dependency |
|---|---|---|
| G0 | Product identity, Evidence Folio / Route Trace direction, and design dials `4/5`, `1/5`, `3/5` are recorded delegated defaults. | UI implemented in `src/components/`; no formal content-density or usability review yet. |
| G1 | Developer/QA owner, overnight route-state accessibility triage, bounded draft repairs, and a traceable honest Morning Report are documented. | Workflow implemented and exercised by the six-hour run; no external user validation yet. The outcome is an evidence-linked Morning Report with checks and gaps, not a compliance score. |
| G2 | Tauri 2 Windows desktop, React/TypeScript, Win11 x64 24H2+ primary and Win10 x64 22H2 compatibility-only are selected. | Native Windows x64 build passes in CI (`.github/workflows/windows-build.yml`, run 51383456889 on Windows Server 2025, image windows-2025-vs2026): 30/30 tests pass on Windows and Tauri produces `Cue_0.1.0_x64_en-US.msi` and `Cue_0.1.0_x64-setup.exe`. Windows 11: run 51419363968 installs the NSIS build on Windows 11 Enterprise build 26200 (ARM64, running the x64 app under emulation) and passes a native UI Automation check on 4/4 surfaces (`evidence/windows11/`). On x64, the `windows-x64-native` job installs the build on Windows Server 2025 (build 26100, the Windows 11 24H2 code base) and passes the same check natively, and NVDA announces the landmarks, button names and level-1 headings (`evidence/accessibility/`). Not verified: a Windows 11 desktop on x64 hardware and Windows 10. |
| G3 | Welcome, Setup/Manifest, Night Shift, route-state inspector/trace, Patch Review, Evidence Folio/Morning Report, Recovery Review, and conditional Quickstart copy are documented. | All seven surfaces are implemented and routed from `src/App.tsx`; the public Quickstart destination is not yet verified, so the CTA stays conditional. |
| G4 | Manifest/preflight, safe origin/action scope, Omega/Tirion handoffs, bounded retry, test/Sonar gate, checkpoint, explicit recovery, and no auto-merge are specified. | Implemented; manifest, checkpoint, workflow and pull-the-plug recovery are covered by automated tests and a live `kill -9` resume. A Tirion candidate was promoted through review, tests and the Sonar gate (`evidence/repair/`), and one was reverted when the gate failed. |
| G5 | Evidence Folio / Route Trace, centered hero, authentic Patrol UI, distinct operational/evidence compositions, and paper/ink direction are user-approved in principle. The Evidence/Audit story has a separate transparent foreground PNG in addition to its background JPG. | UI renders on Linux and on the deployed web build at https://cue-nightshift.vercel.app; no authentic Windows product capture yet. |
| G6 | Light-first palette, type direction, tokens, breakpoints, and low-motion/moderate-density defaults are specified. | Contrast, font-license packaging, display scaling, screen-reader behavior, and native rendering are unverified. |
| G7 | Cue GitHub `assets/` contains three section-background JPGs, transparent folder foreground `assets/cue-evidence-audit-foreground.png`, transparent black-symbol logo `assets/cue-logo.png`, and symbol-only favicon `assets/cue-favicon.png` with a warm-paper tile; all exact roles are mapped in `FRONTEND_SPEC.md`. | Assets are wired into the UI and served from `public/assets/`; authentic Windows product capture remains outstanding. |
| G8 | Tauri/React, local Node/Omega, Tirion roles, MIT license, and the required public SonarQube Cloud path are selected for planning. | Groq is the configured provider with a deterministic local fallback; Sonar project `dr4ken-soul_Cue` exists with gate OK; Tirion 0.5.0.983 runs scoped repairs through Groq. |
| G9 | **Approved as the planning baseline on 2026-12-17 (Africa/Lagos).** | The approval does not reopen delegated choices; implementation was authorised separately and this update is not a new G9 re-review. |

## 4. Event acceptance ledger AC-01–AC-07

These seven IDs are the event/completion taxonomy, **not** the G0–G9 design/spec gates. The mapping is deliberate: AC-06 is the official demo requirement; AC-07 checks the full submission package and mandatory feedback form. A native still is useful supporting evidence but is **not** a separate official rule.

| ID | Event/submission requirement | Current status | Evidence needed to pass |
|---|---|---|---|
| AC-01 | Public repository with README, open-source license, and no committed secrets; project code, agents, and SonarQube project created during the event. | **Passed (Observed)** | Public repository with README, MIT `LICENSE`, `.env.example` only and `runs/` gitignored; code, agents and the Sonar project were created during the event. |
| AC-02 | Build Cue with Tirion and run the agent team on Omega. | **Passed (Observed)** | Omega runs the Scout, Triage and Verifier-Reporter team (`omega.agent.json`); it ran unattended for the six-hour run, in which all 24 Tirion attempts failed on Groq free-tier limits. On 2026-12-23 the repair loop (`scripts/repair.ts`) completed the full chain: the rendered patrol found the `distinct-state` bug, Triage handed a bounded task to Tirion 0.5.0.983, and Tirion's change passed the review policy, typecheck, lint, 33/33 tests, the build and a rendered re-patrol. Round 1 was promoted and reverted by the loop when SonarQube Cloud failed the gate on that commit (findings in Claude Code's scripts); round 3 was promoted as `5f40915` and passed the gate (`evidence/repair/`). Since a Tirion candidate was rejected earlier for adding a hidden heading, the review policy now refuses hidden content. |
| AC-03 | Public SonarQube Cloud project linked to repo; unchanged event quality gate passes on main. | **Live: project exists, gate OK, token verified via deployed endpoint** | `dr4ken-soul_Cue` is public; the SonarCloud quality gate returns OK (`tokenValid: true, gate: OK` at `/api/sonar-status`). Retain the main-branch scan evidence for submission and never weaken the gate. |
| AC-04 | Omega agents run unattended for at least six consecutive hours during the event, with a readable log. | **Passed (Observed from committed evidence)** | Run `run-20261223023604-faa7` in `evidence/nightshift/run-20261223023604-faa7/`: 2205 contiguous events from 2026-12-23T02:36:05Z to 08:38:34Z (6 h 02 min, no gap above the 303 s cycle pause), 72 cycles, 360 route patrols, 76 model triage notes, clean driver exit. It logged 39 error events: 15 of 19 Omega runs and all 24 Tirion attempts failed once Groq's free-tier limits were hit (about cycle 16). The run started from code committed mid-run (`876ca44`, `888c3c9`). Its 550-line `nightshift.log` is committed there and matches `SHA256SUMS`. |
| AC-05 | Pull-the-plug test: stop mid-job, restart, and continue from the last saved step without repeating completed work. | **Passed (automated and live)** | `tests/recovery.test.ts` kills a real worker mid-run and resumes from the checkpoint. Live: the night shift driver was killed with `kill -9` mid-cycle and restarted with `--resume`; it skipped the three completed routes and patrolled only the two pending ones, 15 patrols in 3 cycles with none repeated (`evidence/recovery/run-20261223184800-01e9/`). |
| AC-06 | Authentic demo video of at most three minutes showing Tirion building Cue, Omega agents working, and pull-the-plug recovery. | **Submitted; extended after submission** | The submitted video `evidence/demo/cue-demo.mp4` (1 min 45 s) did not show Tirion building Cue or a live interruption. `evidence/demo/cue-demo-v2.mp4` (2 min 24 s, made after the submission from real captures) shows the Omega patrol finding the bug, the Tirion repair and its gates, the Sonar gate reverting one candidate and verifying the next, the live deployed fix, a live pull-the-plug, the six-hour run and the Windows 11 check. |
| AC-07 | Complete submission by the official cutoff: public repo, SonarQube project link, six-hour log, demo, and required Tirion/Omega feedback form. | **Submitted 2026-12-23 before the cutoff (user-reported)** | Submitted with the public repository, the SonarQube project, the run log at `runs/run-20261223023604-faa7/nightshift.log`, the demo video, the feedback form and the optional Morning Report link. |

### Event eligibility and deadline risk

- The rules allow advance planning, but project code, agents, and the SonarQube project must be created during the event. Do not reuse the removed prototype or any of its artifacts.
- Do not reuse any source, build, tests, run logs, or screenshots from the deleted prototype. Start contest code with Tirion inside the event window and preserve authentic provenance.
- Rechecked on 2026-12-17 (Africa/Lagos): the official close is Wed Dec 23, 11:59 PM IST = **Dec 23, 7:29 PM WAT (Africa/Lagos)**. The event began Thu Dec 17, 12:01 AM IST = **Wed Dec 16, 7:31 PM WAT**. Recheck the official countdown immediately before submission; use the Lagos deadline for planning. Sources: https://www.wemakedevs.org/hackathons/nightshift/rules and https://www.wemakedevs.org/hackathons/nightshift/schedule.

## 5. Judging scorecard and win-oriented product strategy

The official scorecard totals 100 points. It rewards a credible, useful chore and demonstrated collaboration—not just the presence of logos or an agent dashboard.

| Weight | Published judging focus | Cue evidence strategy |
|---:|---|---|
| 25 | Tirion + SonarQube: Tirion central to building; SonarQube issues found/fixed visibly; gate passes on real code. | Use Tirion to build the new project and as the repair worker. Show a real Sonar issue, Tirion-authored change, tests, and unchanged gate result on a substantive repo. |
| 25 | Omega: clear agent roles/handoffs; durable progress; no completed work repeated after restart; long unattended run/log. | Use a small, understandable Omega team (Scout → Triage → Verifier/Reporter), durable checkpoints, event-by-event JSONL log, six-hour run, and pull-the-plug proof. |
| 20 | Tool collaboration: stronger score when Omega reads Sonar results, delegates each code change to Tirion, and holds promotion until Sonar passes. | Make this the core loop: Omega reads approved Sonar/route evidence → creates bounded repair task → calls Tirion → verifies tests and Sonar → marks candidate ready only after gate pass. |
| 20 | Real-team trust: recurring real developer chore and trustworthy agent work. | Route-state accessibility regression triage is the chore. Use explicit scope, evidence, isolated worktree, bounded retries, no secrets/employer data, no auto-merge before gate, and a candid report. |
| 10 | Demo: clear and ≤3 minutes, showing both tools and the pull-the-plug test. | Rehearse a short narrative around one real route-state observation, Tirion patch, Sonar check, Omega handoff, restart/resume, and report. |

**Bonus opportunity:** the event separately recognizes the Best Morning Report. The Evidence Folio should double as a short, useful, honest handover: what was checked, what changed, what passed/failed, what is blocked, and links to evidence. “Fun” presentation must not obscure failures. Social posts and starring Omega are optional; no public post or account action is authorized here.

### Chosen product/task framing

**Cue Night Shift** is an overnight route-state accessibility regression triage and repair crew for an explicitly allowlisted web project. A person provides a stable manifest; Omega patrols states and reads approved SonarQube results; a read-only triage step creates bounded tasks; Omega delegates every code change to Tirion in an isolated worktree; tests and the unchanged Sonar gate decide whether a candidate is verified. No change is promoted before the gate passes, and protected-main/remote actions remain user-authorized.

For the first demo, dogfood the newly built Cue UI and its own route-state manifest, created during the event. Do not seed fake findings or fabricate logs. If the app has no actionable issues, report that honestly rather than inventing a repair. The long run must be a real recurring patrol/queue, not repeated no-op work designed only to fill six hours.

## 6. Phased implementation plan

The P0–P8 stages below are sequence suggestions, not gate numbers or current authorizations. The user has delegated planning choices but has **not** authorized these activities.

### P0 — Eligibility, exact scope, and permission

- Confirm event registration/submission eligibility and follow the event-window rule: create project code, agents, and the SonarQube project during the hackathon.
- Keep all new code, agents, and SonarQube setup inside the official event window. Do not reuse the removed prototype.
- G9 is approved as the planning baseline. Before implementation, the user must still separately authorize the exact patch and Tirion/model/provider use.
- Disclose model provider, files/context sent, telemetry/traces, cost, and service endpoints. Get explicit consent before any non-local model/provider call.
- Confirm the supported Windows access route and exact editions/builds; do not request credentials in chat.

**Exit (met 2026-12-23):** event eligibility understood, scope and data boundaries reviewed, G9 approved, and implementation authorised.

### P1 — Tirion-authored bootstrap and Omega feasibility spike

After authorization, use Tirion to create the new code during the event; do not hand-copy the deleted prototype.

- Selected planning stack: Tauri 2 + React/TypeScript UI; Node.js 22.18+ local Omega worker; file-backed local run/evidence store; Windows WebView2.
- Pin versions and licenses at implementation time. Tauri requires the Windows C++ build tools, WebView2, and Rust; compile on the authorized Windows host.
- Early spike: run Omega's TypeScript runtime on the target Windows 11 host, persist a tiny workflow checkpoint, terminate the process, restart/resume, and invoke Tirion in a bounded worktree. Omega documents Windows support as partial, so this is a must-pass risk check, not an assumption.
- If the Windows spike fails, stop and seek approval before moving Omega to a local Linux container/WSL2 or other platform. That fallback changes packaging and transfer behavior; do not silently pivot.
- Start with an offline/echo model for wiring and deterministic tests. It is not live model evidence. Select a real provider/local model only after its availability, quality, cost, and data boundary are reviewed.

**Exit:** new project skeleton demonstrably created with Tirion during the event; Omega handoff/checkpoint spike passes on the chosen host or an approved fallback is documented.

### P2 — UI and local review workflow

Implement the approved front end without pretending an agent scan has happened:

- Welcome/Overview with the approved editorial hero, real Quickstart CTA only after publication, and authentic Patrol UI when available. Use `assets/cue-logo.png` directly as the transparent black header symbol; pairing it with a separate live “Cue” wordmark in the primary app header only is a delegated presentation choice per `FRONTEND_SPEC.md`. Use `assets/cue-favicon.png` as the symbol-only browser favicon. If Tauri/Windows requires native app-icon sizes/formats, the delegated technical export choice (not a separate user-confirmed brand decision) is to produce those variants from the existing square favicon artwork; preserve its baked-in warm-paper tile and symbol. This is an export-source instruction only: do not redraw/derive a new symbol or add a background to the transparent header logo.
- Use `assets/cue-hero-bg.jpg`, `assets/cue-route-patrol-story.jpg`, and `assets/cue-evidence-audit-bg.jpg` as the section backgrounds. Place `assets/cue-evidence-audit-foreground.png` as a separate transparent folder cutout beside the Evidence/Audit copy on wide screens and below it on narrow screens; do not stretch, crop, or use it as the background.
- Setup/Manifest review, Night Shift run view, route-state index, inspector, ordered Route Trace, Patch Review, Evidence Folio/Morning Report, Recovery Review.
- Keep run status, route visit status, human review, evidence availability, Sonar gate, and patch disposition distinct.
- Show fixture data only if explicitly labeled. Build empty, blocked, error, offline, interrupted, complete-with-gaps, and recovery states.
- Implement keyboard/screen-reader semantics and narrow review-only behavior; no authoring or run-control affordance on narrow screens.

**Exit:** UI contracts match `FRONTEND_SPEC.md`; selection and provenance are consistent; manual keyboard/screen-reader/zoom review has evidence.

### P3 — Omega team and durable route-state patrol

Use Omega as the runtime agent framework; keep roles small and explicit:

1. **Scout:** read-only route-state patrol and Sonar issue intake; emits evidence-linked observations.
2. **Triage:** deduplicates and scopes actionable work; refuses to invent a fix when evidence is uncertain.
3. **Verifier/Reporter:** coordinates Tirion work, tests, Sonar gate, recovery, and the Morning Report.

- All state-changing code work goes through Tirion's CLI/worker interface, in a separate worktree and with a constrained file/origin scope.
- Persist workflow state, stable task IDs, attempt count, completed task IDs, and structured timestamped logs. Define idempotent task boundaries before implementing resume.
- Bound retries: one initial Tirion attempt plus at most one retry for a recoverable verification failure; otherwise stop and report. This prevents runaway model cost and loops.
- For each cycle, log real work, no-work, waiting, failure, or recovery distinctly. Do not turn a heartbeat into a claim of progress.

**Exit:** integration tests demonstrate handoffs, durable checkpoints, safe stop, no duplicate completed work, and exact report provenance.

### P4 — Tirion, SonarQube, and gated repair loop

- Tirion is both the tool used to build Cue and the coding worker invoked by Omega. The official event page documents headless `tirion --prompt` use; verify exact current CLI/API before implementation.
- Omega reads SonarQube issues only through the approved project/token/scope. Route observations and Sonar findings become separate, traceable task types.
- Tirion writes candidate changes in a dedicated worktree. Run route-state tests and project checks; run the **unchanged** event quality gate.
- Mark a candidate “verified” only when tests and Sonar pass. Failed attempts remain visible. Do not merge/promote any code before Sonar passes; no push/merge to protected main without explicit user authorization.
- Start from actual findings in substantive Cue code, not a nearly empty repo or staged issue list.

**Exit:** one visible end-to-end finding → Omega triage → Tirion patch → tests → Sonar pass → candidate report, with approved payloads and real artifacts.

### P5 — Windows native and compatibility validation

- Primary: disposable Windows 11 x64 24H2+ with WebView2, Rust/MS C++ build tools, Node 22.18+, and the approved test environment.
- Compatibility: separate Windows 10 x64 22H2 test; compatibility only, not a security-support promise.
- Selected native UI E2E route for planning: Tauri's WebdriverIO service, which documents Windows support. Use it for the actual app, not as a substitute for manual accessibility or the six-hour run; no installation or Cue test has occurred.
- Omega Windows support is partial. Keep the first spike early, and do not assume a long Windows run is supported until evidence exists.
- Tirion's Windows isolation differs by host: Win11 24H2/build 26100+ may use a process container when the environment supports it; earlier Windows can fall back to restricted-token behavior with different read/network limits. Verify the actual sandbox mode with `tirion doctor` on each host; do not equate Win10 compatibility with the Win11 isolation boundary.
- Record edition/build, actual Tirion sandbox mode, runtime versions, app hash, target/manifest hash, network policy, and results.

**Access status:** no agent-accessible Windows session/route is supplied in this worktree, so native validation is currently blocked by a concrete missing host/access path. The selected environment is a disposable Win11 x64 24H2+ VM/session, plus a separate Win10 host for compatibility. A user/host owner must provide a supported access mechanism before any test can start.

**Runner constraints (research-backed, not a Cue test):** the current standard GitHub-hosted x64 Windows labels are Windows Server 2025/2022; the listed Windows 11 runner is ARM64, not Cue's x64 target. Hosted runners are useful for repeatable build/unit checks, but do not establish Windows 11 x64 24H2 desktop compatibility or native-capture evidence. A GitHub-hosted job is capped at six hours—the exact required soak duration—so setup/teardown would leave no safe margin. Avoid a persistent self-hosted runner for public-repo code. **Selected primary environment:** a dedicated disposable Win11 x64 24H2+ VM/session with a clean snapshot, no employer material or reusable credentials, and reviewed network/clipboard/file-sharing boundaries. Windows Sandbox is a fallback only: it is unavailable on Windows Home; default networking and clipboard redirection are enabled; closing it discards its state. If used, configure its `.wsb` networking, clipboard, and mapped folders explicitly and plan a controlled way to preserve authentic logs.

### P6 — Quality, privacy, and accessibility verification

- Run formatter/lint/type/unit/integration tests using approved commands and pinned dependencies.
- Confirm production code has no test-only privileged WebDriver plugin or debug endpoint.
- Verify allowed origins, local file access, process permissions, no secrets in logs, and no unexplained network destinations.
- Disable unnecessary tool telemetry/traces where supported, and verify actual settings for the pinned versions. Telemetry opt-out does not prevent model-provider data transmission.
- Perform keyboard, screen-reader, zoom/reflow, contrast, reduced-motion, and Windows WebView review. Automated accessibility checks alone do not establish WCAG conformance.
- SonarQube Cloud analysis is an external transfer; exact source/report scope must be approved before any scan. Never weaken the event quality gate.

**Exit:** real main branch passes the event Sonar gate and the declared test suite; privacy/accessibility review records scope and gaps.

### P7 — Six-hour run and pull-the-plug recovery

Pre-register the protocol:

- OS/build, machine, app/agent/provider versions, target, manifest hash, start/end/timezone, power/network conditions, and exact six-hour interval.
- Define the real recurring workload: re-check the approved route states and newly observed Sonar/route tasks on a documented schedule. No synthetic tasks or intentional no-op padding.
- Record each agent handoff, route-state, task, test, Sonar result, checkpoint, retry, wait, and error with timestamps. Keep local logs in Cue's per-user data/run directory, outside the checked-out source tree; disclose before any transfer.
- During an active task, terminate the process as the demo will. Restart it, validate checkpoint identity, and prove the next step resumes without repeating completed work.
- The unattended six-hour interval must occur during the event and be genuinely unattended. Retain logs and disclose gaps, cancellations, or manual interventions.

**Exit:** actual six-hour Omega run and actual pull-the-plug pass on the selected target; no fabricated logs. If the selected Windows Omega spike fails, do not claim the Linux fallback is equivalent until that architecture is separately tested.

### P8 — Morning Report, demo, submission

- Morning Report/Evidence Folio: concise, accurate handover with tasks attempted, route states visited, observations, code changes, tests, Sonar status, recovery, failures, unresolved items, and evidence links. No compliance score or “all clear” without support.
- Demo ≤3 minutes. Suggested sequence: 1) show Tirion building Cue (real capture), 2) show Omega agent roles/work on a real task, 3) show Tirion patch and unchanged Sonar gate, 4) terminate mid-task and resume from saved step, 5) show honest Morning Report. Edit only for clarity; don't stage a fake run.
- Complete the mandatory Tirion/Omega feedback form. Submit the public repo, Sonar project, run log, and demo before the official cutoff.
- Optional: Morning Report bonus, social-post bonus, and Omega-star prize draw. All external posts/account actions require user authorization; they are not performed here.

**Exit:** AC-01–AC-07 pass or the user/event accepts a documented exception; release/submission actions receive explicit user approval.

## 7. Verification strategy and test matrix

### Test layers

| Layer | Purpose | Example assertions | Evidence |
|---|---|---|---|
| Unit | Pure schema, task, state, and checkpoint logic. | Stable route-state/task IDs; manifest validation; bounded retry; checkpoint version/hash. | Test output, source revision, tool versions. |
| Component/integration | UI and local persistence. | One selected record drives inspector/trace; recovery states truthful; patch status not confused with accessibility result. | Scenario output and manual notes. |
| Omega workflow | Roles, handoffs, durable steps. | Scout → Triage → Tirion worker → Verifier; failure path; no duplicate task on resume. | Real Omega trace/event log and checkpoint. |
| Tirion worker | Actual code-generation role. | Prompt/file scope disclosed; patch confined to worktree; tests/results captured. | Tirion session/build record, patch diff, provider/telemetry settings. |
| SonarQube | Real code-quality gate. | Approved project/scope; findings visible; unchanged quality gate green on main. | Project link, scan metadata, gate result; no secrets. |
| Native Windows E2E | Actual desktop app and WebView2. | Install/launch, keyboard, project setup, selected route-state, trace, recovery. | OS/build/runtime/app hash, native logs/capture. |
| Accessibility manual | Human review beyond automation. | Keyboard-only, screen reader, zoom/reflow, focus/status semantics. | Tester, platform, scope, issues/retest. |
| Six-hour soak | Unattended actual job. | Duration, route/task cycles, handoffs, logs, no silent crash/false progress. | Pre-registered protocol and raw local logs. |
| Pull-the-plug | Mid-task crash/restart. | Last saved step restored, no lost/duplicate completed task. | Before/after checkpoint, trace IDs, comparison. |

### Test matrix

Every row is **not run** unless real evidence is later reviewed.

| ID | Scenario | Expected result | Current status |
|---|---|---|---|
| T01 | Open Cue with no project/manifest | Explain setup; no fake scan, score, or zero-findings claim. | Implemented: Welcome shows “No patrol run is selected” with no fake results; no automated UI test yet |
| T02 | Invalid manifest or unapproved origin | Block before navigation; identify the issue. | Passed (automated): `tests/manifest.test.ts`, `tests/workflow.test.ts` |
| T03 | Changed manifest/checkpoint version | Refuse unsafe resume/rebind; preserve record for review. | Passed (automated): `tests/checkpoint.test.ts` |
| T04 | Route-state selected in list | Inspector, trace, and evidence all resolve the same stable ID. | Implemented in the UI; no automated UI test yet |
| T05 | Patrol observation | Record source, exact route/state, time, actual evidence, and uncertainty. | Passed (automated): `tests/observations.test.ts`, `tests/workflow.test.ts` |
| T06 | Sonar issue intake | Store issue key/rule/status and source; no source context beyond approved scope. | Implemented: `sonarIntake` reads open issues for `dr4ken-soul_Cue`; observed live with a validated token |
| T07 | Triage uncertain/duplicate finding | Link evidence, deduplicate without deleting raw observations; defer uncertain work. | Passed (automated): `tests/workflow.test.ts` (no invented work item when no check fails) |
| T08 | Tirion repair worker | Code change only in dedicated worktree; no unapproved file or target mutation. | Observed 2026-12-23: Tirion 0.5.0.983 completed a scoped repair in a temporary workspace and returned a diff for `index.html`; the candidate was rejected at review (hidden heading games the check) |
| T09 | Tests fail after patch | Candidate remains unverified; at most one bounded retry; preserve both attempts. | Done: in rounds 2 and 3 Tirion candidates that failed `tsc` were rejected; the next attempt received the compiler output (`evidence/repair/task-r-setup-1-round2/`, `-round3/`) |
| T10 | Sonar gate fails | No promotion/merge; report exact failed gate and route to review. | Done: SonarQube Cloud failed the gate on promoted commit f81c548 and the loop reverted it on main (ca02df5) (`evidence/repair/task-r-setup-1/`) |
| T11 | Sonar gate passes | Candidate marked verified only after tests and gate pass; still no remote action without approval. | Done: Tirion candidate promoted as 5f40915 passed the gate and was marked verified after review and tests (`evidence/repair/task-r-setup-1-round3/`) |
| T12 | Interrupt during active Omega task | Durable checkpoint records last completed step and current task state. | Passed (automated): `tests/recovery.test.ts` |
| T13 | Restart after pull-the-plug | Resume at next unfinished step; no completed task repeats; log evidence matches. | Passed (automated and live): `tests/recovery.test.ts`, and a live `kill -9` of the night shift resumed without repeating routes (`evidence/recovery/run-20261223184800-01e9/`) |
| T14 | Corrupt/mismatched checkpoint | Block resume and preserve it; no silent reset. | Passed (automated): `tests/checkpoint.test.ts` |
| T15 | Six-hour unattended run | Real scheduled patrol/repair work, honest waits/errors, timestamped log for ≥6h. | Passed (Observed): `evidence/nightshift/run-20261223023604-faa7/`, 6 h 02 min, 72 cycles, 39 error events recorded honestly |
| T16 | Permission denied/full storage | Safe stop with accurate preservation statement; no silent loss. | Not tested |
| T17 | No model/provider available | Fail safely or use approved local echo for wiring only; never report real findings. | Passed (automated): `tests/provider.test.ts` falls back to deterministic local notes |
| T18 | Telemetry and outbound traffic review | Only approved endpoints/payloads; settings verified; no secrets. | Partly reviewed: outbound hosts are Groq, SonarCloud and the loopback target; Tirion telemetry to events.sonardata.io was blocked by the sandbox network |
| T19 | Keyboard-only core flow | Setup/review/recovery operable with visible focus and logical order. | Passed (automated): every control on every route reached by Tab with a visible focus ring and no trap, and the screens opened with Tab and Enter (`scripts/a11y-check.ts`, `evidence/accessibility/a11y-report.json`); no human pass |
| T20 | Screen reader, zoom, reduced motion | Semantic list/inspector/trace; status announcements; reflow; motion reduced. | Partly: NVDA (automated with Guidepup on x64 Windows Server 2025) announces the navigation landmark, button names and each screen's level-1 heading, 6/6 checks (`evidence/accessibility/nvda-transcript.txt`); axe finds 0 WCAG A/AA violations; no human listening, zoom or reduced-motion test |
| T21 | Narrow-screen view | Read/review only; no authoring or run controls. | Not tested |
| T22 | Windows 11 clean launch and native E2E | Actual app works on exact declared Windows/WebView2 version. | Passed on Windows 11 Enterprise build 26200 (ARM64, x64 emulation, WebView2 159.0.4402.55): silent NSIS install, launch and a UI Automation check of 4/4 surfaces (run 51419363968); x64 hardware not tested |
| T23 | Windows 10 compatibility | Exact supported scope/failures recorded; no security-support claim. | Blocked: no Windows session |
| T24 | Tauri + Omega/Tirion feasibility spike | Local process handoff, checkpoint, and child-process cleanup work on Win11. | Partly: tests including pull-the-plug recovery pass on Windows Server 2025, and the installed app runs on Windows 11; Omega and Tirion were not run on Windows |
| T25 | Authentic native still (supporting evidence, not a separate event rule) | Actual app on Windows; private data redacted. If no screenshot is needed, mark not collected rather than fabricate one. | Collected: `PrintWindow` captures of the real Cue window on Windows 11 in `evidence/windows11/` |
| T26 | ≤3-minute demo | Shows Tirion build, Omega agents, Sonar gate, pull-the-plug, honest report. | Done: `evidence/demo/cue-demo.mp4` (submitted) and `evidence/demo/cue-demo-v2.mp4` (after submission; adds the Tirion repair loop, live pull-the-plug and Windows 11) |
| T27 | Submission | Repo, Sonar link, log, demo, and feedback form all accepted before cutoff. | Submitted before the cutoff (user-reported) |

## 8. Evidence record and stop conditions

For every test, keep a local record:

```text
Evidence ID / related AC and T IDs:
Status:
Source revision / artifact hash:
OS edition, build, architecture; WebView2/runtime:
Tirion/Omega/Node/model/provider/Sonar versions:
Target and manifest hash (redacted):
Start/end time and timezone:
Agent roles, handoffs, task IDs, attempts:
Exact result, including failures and waits:
Logs/checkpoint/diff/report paths:
Network/telemetry and privacy review:
Known gaps and reviewer decision:
```

Pause immediately on unapproved external calls, unexpected destinations, secret exposure, unbounded target changes, false progress, checkpoint duplication/loss, gate weakening, unsafe code promotion, or any action beyond the user's specific grant. Preserve the first failure; do not rerun until green and discard evidence.

## 9. Research references

Official sources reviewed for the delegated planning choices; re-check them at implementation time. The source pages do not authorize tool use or data transfer.

- Night Shift overview, official rules, schedule/deadline, and scorecard: https://www.wemakedevs.org/hackathons/nightshift, https://www.wemakedevs.org/hackathons/nightshift/rules, and https://www.wemakedevs.org/hackathons/nightshift/schedule
- Tirion Windows sandbox and telemetry: https://www.tirioncode.com/reference/sandbox/windows/ and https://www.tirioncode.com/reference/security/telemetry-and-feedback/
- Omega repository, installation, and runtime: https://github.com/future-agi/omega and https://github.com/future-agi/omega/blob/main/docs/public-docs/get-started/installation.md
- Tauri WebDriver tests, Windows prerequisites, and WebView2: https://v2.tauri.app/develop/tests/webdriver/, https://v2.tauri.app/start/prerequisites/, and https://v2.tauri.app/reference/webview-versions/
- GitHub Actions job limits, hosted runner labels/images, and self-hosted runner security: https://docs.github.com/en/actions/reference/limits, https://docs.github.com/en/actions/reference/runners/github-hosted-runners, https://github.com/actions/runner-images, and https://docs.github.com/en/actions/security-guides/security-hardening-for-github-actions
- Windows Sandbox requirements/configuration and defaults: https://learn.microsoft.com/en-us/windows/security/application-security/application-isolation/windows-sandbox/ and https://learn.microsoft.com/en-us/windows/security/application-security/application-isolation/windows-sandbox/windows-sandbox-configure-using-wsb-file
- OSI's MIT license listing and license text: https://opensource.org/licenses and https://opensource.org/licenses/mit-license.php
- SonarQube Cloud GitHub analysis and Vortex: https://docs.sonarcloud.io/advanced-setup/ci-based-analysis/github-actions-for-sonarcloud/ and https://docs.sonarsource.com/sonarqube-cloud/administering-sonarcloud/ai-features/sonar-vortex
- WCAG and axe-core: https://www.w3.org/WAI/standards-guidelines/wcag/ and https://github.com/dequelabs/axe-core
- Image semantics, alternative text, decorative-versus-informative imagery, and section asset mapping are documented in `FRONTEND_SPEC.md` §11 with links to W3C WAI, Nielsen Norman Group, and a directional 2026 homepage survey.
