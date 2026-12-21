# CLAUDE.md — Cue

> **G9 APPROVED AS PLANNING BASELINE — DOCUMENTATION ONLY.** This worktree is for planning Markdown. Do not write application code, install dependencies, build, run a preview, connect services, send data, create a SonarQube project, commit, push, merge, or publish without fresh, action-specific authorization. The user's planning approval and delegation to choose defaults do **not** authorize implementation or external data transfer.

## 1. Project identity and current status

**Cue** is a local-first, desktop-first route-state accessibility patrol for web projects. The chosen Night Shift framing is an overnight developer chore: inspect an explicitly approved route-state manifest, turn evidence-backed issues into bounded repair tasks, have Omega coordinate and hand code changes to Tirion, and verify candidate changes with tests and SonarQube before they can be promoted. The proposed workflow preserves a human review point; no code is merged before the SonarQube gate passes.

**Current worktree:** planning Markdown only. No Cue source code or agent exists here. No app-source/planning-doc commit, push, merge, or upload has been made from this worktree. The current GitHub `assets/` directory contains the three section-background JPGs, the transparent Evidence/Audit foreground PNG, the transparent black-symbol logo PNG, and the symbol-only favicon PNG; exact paths and roles are in `FRONTEND_SPEC.md`. This documentation update made no remote repository changes.

**Hackathon timing (official page rechecked 2026-12-17, Africa/Lagos):** Night Shift hacking runs Dec 17–23, 2026 (IST); project code, agents, and the SonarQube project must be created during the event. Submissions close Wed Dec 23 at 11:59 PM IST, which is **7:29 PM WAT (Africa/Lagos)**. The event has started; re-check the official countdown before submission. Timing does not remove the user's authorization or privacy requirements. Sources: https://www.wemakedevs.org/hackathons/nightshift/rules and https://www.wemakedevs.org/hackathons/nightshift/schedule.

**Important eligibility note:** a temporary, unauthorized prototype was previously created and removed. Do not reuse its source, build, tests, logs, or screenshots. The event disqualifies recycled projects; if any part of that prototype predates the event, the user should clarify eligibility with the organizers. New contest code must be authored with Tirion during the event window and independently verified.

## 2. Authority and decision labels

When instructions or sources disagree, use this order:

1. The user's latest explicit request and corrections.
2. User-approved requirements and decisions recorded here and in the core specifications.
3. Explicitly delegated planning decisions (assistant choice authorized by the user), which remain recommendations for review until reflected in an approved specification.
4. Observed repository contents and real product behavior.
5. Current primary documentation for chosen tools/platforms.
6. Other assistant recommendations and examples.

Label important statements as **User-approved**, **Delegated planning choice**, **Observed**, **Research-backed**, **Open dependency**, or **Sample**. Do not present an assistant choice as something the user originally stated. Do not turn a research result or a test on another artifact into Cue evidence.

### Why a status can be open or blocked

- **Open decision** means the necessary product choice has not been recorded. The assistant must ask or, when the user explicitly delegates the choice, make a reasoned recommendation and label it as delegated.
- **Blocked dependency** means a required resource, permission, external approval, or test result does not exist. It is not an accusation that the user failed to answer. Explain the exact dependency.
- **Not started** means no implementation/evidence exists. A planning document cannot pass a six-hour run, recovery test, native capture, integration, or quality gate.

## 3. Source-of-truth map

| File | Owns | Must not duplicate inconsistently |
|---|---|---|
| `CLAUDE.md` | Authorization, decision history, current gate/acceptance status, hard guardrails | Detailed screen recipes or implementation commands |
| `APP_BLUEPRINT.md` | Product boundary, architecture, agent roles, flows, data contracts, integrations, privacy | Fine-grained visual tokens |
| `FRONTEND_SPEC.md` | Screen map, copy, section-asset map, visual system, interaction states, responsive and accessibility behavior | Service payloads or release authorization |
| `BUILD_GUIDE.md` | Phases, judging scorecard, verification, evidence, test matrix, submission/release | A second UI spec |
| `README.md` | Short project index and present status | Full copies of other specifications |

Do not re-create separate `ACCEPTANCE_GATES.md`, `TEST_MATRIX.md`, `PROJECT_BLUEPRINT.md`, or other side documents. Useful content from the former `docs/` drafts has been consolidated into the four core files.

## 4. Design/spec gate ledger G0–G9

These are **planning/specification gates**, not proof that an app or hackathon deliverable exists. G0–G8 record planning choices and concepts; G9 is the user's explicit approval of `CLAUDE.md`, `APP_BLUEPRINT.md`, `BUILD_GUIDE.md`, and `FRONTEND_SPEC.md` as the planning baseline, not a request to reselect delegated defaults. `README.md` is only an index. The current user-requested asset/design edits remain documentation-only; they do not authorize implementation, service use, uploads, repository actions, or publication.

| Gate | Topic | Planning record / approval status | Implementation or evidence still needed |
|---|---|---|---|
| G0 | Product identity and design dials | Route-state patrol / Evidence Folio direction and `DESIGN_VARIANCE=4/5`, `MOTION_INTENSITY=1/5`, `VISUAL_DENSITY=3/5` are documented delegated defaults; part of the G9 packet review. | No implemented UI, content-density test, or visual/usability review. |
| G1 | User, first task, success | Developer/QA owner; overnight, evidence-backed route-state accessibility patrol with bounded draft repairs and human promotion control are documented defaults; part of G9. | No real task/workflow validation; no real Morning Report or findings. The intended outcome is a traceable report that separates observations, repairs, checks, human review, and gaps—not a compliance score. |
| G2 | Platform and product form | Tauri 2 Windows desktop, React/TypeScript, Win11 x64 24H2+ primary, Win10 x64 22H2 compatibility-only are documented; part of G9. | No Windows host/session, native build, Omega feasibility spike, or compatibility evidence. |
| G3 | Information architecture, content, copy | Welcome/Overview, Setup/Manifest, Night Shift, route-state inspector/trace, Patch Review, Evidence Folio/Morning Report, and Recovery Review are documented; conditional Quickstart CTA is specified; part of G9. | No UI exists; the real public Quickstart destination does not yet exist or has not been verified. |
| G4 | Interaction and UX contracts | Explicit JSON manifest/preflight, no unapproved route discovery, Omega triage, scoped Tirion patches, test/Sonar gate, durable checkpoint, explicit recovery, and no auto-merge are documented; part of G9. | No implementation, workflow execution, or end-to-end/recovery test. |
| G5 | Composition and creative direction | Evidence Folio / Route Trace, centered hero, authentic Patrol UI below headline, distinct operational/evidence compositions, and paper/ink direction are user-approved in principle. The Evidence/Audit story uses a separate transparent foreground PNG in addition to its section-background JPG. | No rendered UI or authentic product capture. |
| G6 | Visual system and motion | Light-first palette, Newsreader/Inter/IBM Plex Mono direction, layout tokens, low motion, and moderate density are documented delegated defaults; part of G9. | Contrast, font-license packaging, display scaling, screen-reader behavior, and native Windows rendering are not verified. |
| G7 | Assets and authentic evidence | Cue GitHub `assets/` contains the three section-background JPGs (`assets/cue-hero-bg.jpg`, `assets/cue-route-patrol-story.jpg`, `assets/cue-evidence-audit-bg.jpg`), transparent foreground PNG (`assets/cue-evidence-audit-foreground.png`), transparent black-symbol logo (`assets/cue-logo.png`), and symbol-only browser favicon (`assets/cue-favicon.png`) on a warm-paper tile. Placement and usage are in `FRONTEND_SPEC.md`. | UI implementation and authentic Windows product capture remain to be done. Use the user-directed black symbol and browser favicon, the delegated separate “Cue” app-header wordmark, and—only if native icon exports are required—the delegated technical source choice to export size/format variants from the square favicon artwork. This is not a separate user-confirmed brand decision; do not redraw/derive a symbol or add a background to the transparent logo. Do not use withdrawn Pexels 5993559 or referenced photo 5993557. |
| G8 | Technical plan, research, tools | Tauri 2 + React/TypeScript, local Node 22.18+ Omega worker, Tirion coding/patch roles, MIT license, and required public SonarQube Cloud path are documented planning choices; part of G9. | No service is connected or used, no Sonar project/scan exists, and no model provider is selected; payload, consent/cost, Windows feasibility, and actual compatibility remain unverified. |
| G9 | Final specification review | **Approved as the planning baseline on 2026-12-17 (Africa/Lagos); the current requested edits are documentation-only.** | The approval covers the four core documents; it is not a re-selection of delegated defaults and grants no implementation or external-action authorization. This update is not recorded as a new G9 re-review. |

### Delegated planning decisions — 2026-12-17

The user explicitly said “you choose” and asked for choices that work and preserve/improve win potential. The following are assistant-selected planning defaults, not claims that the user originally specified the details:

1. **Product form:** one local-first Tauri 2 Windows desktop app, with a React/TypeScript UI and a local Omega Node worker. No hosted product backend. A separate marketing site is not in the MVP; the app's Welcome/Overview uses the approved editorial composition. The “Read the Quickstart” link appears only when the real public Quickstart exists.
2. **First target/task:** an explicitly allowlisted web project, beginning with Cue's own new UI for dogfooding. The recurring chore is route-state accessibility regression triage and a verified draft fix—not a general-purpose autonomous code agent.
3. **Route policy:** explicit manifest first. The system may suggest a missing route/state for human review, but it must not execute discovered routes without approval.
4. **Agent/tool roles:** Tirion is the coding agent used to create the contest project and the bounded code-change worker. Omega runs the durable agent team that inspects, triages, assigns work to Tirion, verifies results, and writes the Morning Report. “Best” collaboration is the target: Omega can read approved SonarQube findings, hand each code change to Tirion, and prohibit promotion until SonarQube passes.
5. **Promotion safety:** candidate changes stay in a dedicated local worktree/branch. Tests and the unchanged Sonar quality gate must pass before a candidate is called verified. No automatic push/merge to protected main; user authorization is required for remote or destructive actions.
6. **License:** MIT selected as the low-friction permissive OSS default for this hackathon. MIT is OSI-approved and meets the event's open-source-license requirement. Confirm the copyright owner and dependency notices before adding the actual license file. This is not legal advice; Apache-2.0 is an alternative if explicit patent terms are a priority.
7. **Windows plan:** use an ephemeral/disposable Windows 11 x64 24H2+ environment for native build/E2E/capture and a separate Windows 10 22H2 compatibility environment. The strategy is selected; no actual access route or machine has been provided. Use a short Omega/Tirion handoff-and-recovery spike before committing to the full implementation. Omega's published support for Windows is partial; do not call it verified.
8. **Visual dials:** distinctive but disciplined editorial expression (`4/5`), low motion (`1/5`), moderate information density (`3/5`). These are chosen defaults for review, not measured quality claims.

## 5. Project acceptance and contest ledger AC-01–AC-07

These event requirements are separate from design/specification gates G0–G9. “Decision recorded” is not “criterion passed.” The seven-ID taxonomy is deliberate: AC-06 is the required demo; AC-07 is submission-package completeness, including the mandatory feedback form. A native still is supporting evidence only, not a separate official rule. The official rules and submission list were rechecked on 2026-12-17 (Africa/Lagos).

| ID | Requirement | Current status | What remains |
|---|---|---|---|
| AC-01 | Public repository with README, open-source license, and no committed secrets; create the project code, agents, and SonarQube project during the event. | **MIT choice recorded; project gate not passed** | Add the real README/license and create project code, agents, and SonarQube project during the event; repository publication still requires separate authorization. |
| AC-02 | Build the project with Tirion and run the agent team on Omega. | **In progress: Tirion CLI 0.5.0.983 installed; Omega validate wired; model key present** | Tirion and Omega are installed locally and the Omega agent spec validates. A real multi-agent run with the model provider still needs the six-hour run (AC-04). |
| AC-03 | Public SonarQube Cloud project linked to the repository; the unchanged event quality gate passes on main. | **Live: project exists, gate status OK, token verified** | Project `dr4ken-soul_Cue` is public and the SonarCloud gate returns OK via the deployed `/api/sonar-status` endpoint (`tokenValid: true, gate: OK`). Record the exact main-branch result and preserve it at submission. |
| AC-04 | Omega agents run unattended for at least six consecutive hours during the event, with a readable log. | **Not started** | Conduct a real recurring patrol/repair queue; retain timestamps, actual work/wait/error states, handoffs, and versions. No sleep loop, fabricated progress, or human intervention during the unattended interval. |
| AC-05 | Pull-the-plug recovery: stop the program mid-job, restart it, and continue from the last saved step without repeating completed work. | **Not started** | Demonstrate an actual interruption, validated durable checkpoint, exact resumed task/step, and no lost or duplicated completed work. |
| AC-06 | Authentic demo video of at most three minutes, showing Tirion building Cue, Omega agents working, and the pull-the-plug test. | **Not started** | Record after real verification; preserve a truthful, un-staged capture and disclose gaps. Any still/native screenshot is supporting evidence only; it must be an authentic capture, not a separate official criterion. |
| AC-07 | Complete the required submission by the official cutoff: public repo, SonarQube project link, six-hour log, demo, and mandatory Tirion/Omega feedback form. | **Not started** | Verify every artifact/link and form; submit before **2026-12-23 7:29 PM WAT (Africa/Lagos)**, rechecking the live official page first. Social posts and starring Omega are optional, separate actions. |

**Scoring alignment:** official scorecard weights: 25 points for Tirion + SonarQube, 25 for Omega, 20 for tool collaboration, 20 for a real/trustworthy chore, and 10 for the demo. The target collaboration pattern is Omega reading Sonar results, handing code changes to Tirion, and enforcing the Sonar gate before promotion. Best Morning Report is a separate bonus opportunity; social posting and starring Omega are optional actions and are not authorized here.

### Historical record

- Research/planning is not a run or approval.
- The discarded unauthorized prototype passed a local build, four Playwright tests, and automated axe checks on its own views. Those results are not Cue evidence and must not be reused or reported as a contest pass.
- A native Tauri build was not run. No Windows session, Tirion/Omega integration, Sonar scan/upload, six-hour run, pull-the-plug test, OBS capture, commit, push, merge, or publication has occurred.
- The prior preview on port 1420 was stopped; a later check found no listener.

## 6. User-approved product constraints

- Local-first and desktop-first route-state accessibility patrol.
- Windows 11 x64 24H2+ primary; Windows 10 x64 22H2 compatibility-only, not a security-support promise.
- Narrow screens are review-only, not patrol authoring/control.
- Evidence Folio / Route Trace visual direction; centered hero; one CTA; authentic Patrol UI beneath the headline; semantic route list/table, inspector, and trace.
- CTA is exactly **“Read the Quickstart”** and only links to the real public Quickstart once that public file exists.
- **User-directed brand assets:** use `assets/cue-logo.png` directly as the transparent black Cue symbol; use `assets/cue-favicon.png` as the symbol-only browser favicon with its warm-paper tile. **Delegated presentation:** pair the symbol with a separate “Cue” wordmark in the primary app header only. If Tauri/Windows requires native icon exports, the delegated technical choice (not a separate user-confirmed brand decision) is to export size/format variants from the existing square favicon artwork, retaining its tile and symbol. Do not redraw/derive a symbol or add a background to the transparent logo. Follow `FRONTEND_SPEC.md`. No compliance score/badge. The projected 92/100 is **not a win probability** and must never be represented as one.
- Use the selected assets exactly as mapped in `FRONTEND_SPEC.md`: three section backgrounds (`assets/cue-hero-bg.jpg`, `assets/cue-route-patrol-story.jpg`, `assets/cue-evidence-audit-bg.jpg`); the separate transparent foreground cutout `assets/cue-evidence-audit-foreground.png`; the transparent black symbol `assets/cue-logo.png` for the header; and the symbol-only, warm-tile favicon `assets/cue-favicon.png`. Do not use the foreground cutout as a section background.
- No service call or data upload is approved. Disclose the exact service, payload, retention, telemetry, access, and cost first; get separate explicit approval.
- No employer code, data, secrets, credentials, or private target content in the contest project.

## 7. Authorization and patch control

### Current authorization

The current authorization remains **planning Markdown only**. The user's delegation to choose planning defaults does not authorize code, package installs, builds, tests, Windows sessions, service connections, Sonar analysis, data transfer, screenshots, commits, pushes, merges, or publication.

### Before implementation or contest submission

1. G9 is approved as the four-document planning baseline. The current user-requested edits are documentation-only; neither the original approval nor these edits authorize implementation or external actions, which still need separate, action-specific authorization.
2. The user separately authorizes a precise implementation scope. Because Night Shift requires the project be built with Tirion, the planned code-generation activity must use Tirion; before any provider/model call, disclose the exact code/prompt/tool-result payload and cost and obtain consent.
3. The user separately authorizes a Windows host/session, any provider or hosted service, and the exact files/fields to transfer.
4. The user separately authorizes repository creation/use, commits, pushes, merge, Sonar project creation/scan, feedback-form submission, or public social post.
5. Do not use the discarded prototype. Start all contest code/agents in the hackathon window and retain genuine evidence of that work.

A previously skipped/ unanswered question, tool availability, a delegated planning choice, or a passing test on another artifact is not permission.

## 8. Service, privacy, and transfer guardrails

- **No transfer is approved.** This includes source code, route manifests, URLs, DOM/page content, prompts, model context, command output, screenshots, traces, logs, findings, Sonar analysis, and credentials.
- **Tirion:** current official documentation describes usage telemetry as on by default and release-channel session traces as off by default. If enabled/sent, a trace can include prompts, answers, commands, file contents, and pictures; images are not redacted. Tirion's selected model provider receives prompts, context, and tool results. Disabling telemetry does not make a remote model call local. Before any Tirion use, specify model/provider, exact context/files, telemetry and trace settings, cost, and consent. Current docs: https://www.tirioncode.com/reference/security/telemetry-and-feedback/ and https://www.tirioncode.com/reference/sandbox/windows/.
- **Omega:** current repository docs state Node.js >=22.18.0; Windows support is partial. The CLI/TUI can send usage/crash telemetry by default; the reviewed repo documents `OMEGA_TELEMETRY=0` / `DO_NOT_TRACK=1` as opt-outs. Reconfirm version-specific settings before use. No Omega call or provider is approved.
- **SonarQube Cloud:** public project analysis is the recommended contest route, but it uploads analysis from the project. Before creating a project/scanning, disclose source scope, exclusions, report contents, visibility, retention, and account/cost. No upload is approved.
- Do not place tokens/secrets in frontend files, public issues, logs, screenshots, query strings, or these documents. Never ask for credentials in chat.

## 9. Substitution and evidence rules

- Do not substitute Tirion, Omega, SonarQube Cloud, Windows targets, or user-approved product constraints without explaining scoring/security/cost/coverage impact and receiving approval.
- Record real environment versions, exact run times/timezone, source revision, manifest hash, task IDs, agent handoffs, attempts, Sonar gate, and outcome.
- Label fixtures as fixtures. A fixture, static screenshot, test loop, idle process, or generated artifact is not a real patrol, authentic native capture, six-hour run, or recovery test.
- A green Sonar quality gate is a code-quality criterion, not an accessibility-compliance verdict.
- The Morning Report should be concise and useful, state what was done and what failed, show evidence links, and never conceal uncertainty. A truthful report is preferable to a polished but misleading one.
