# Cue — Application Blueprint

> **G9 PLANNING BASELINE APPROVED; IMPLEMENTATION BUILT.** The user delegated planning choices; this blueprint records the assistant-selected defaults and their rationale. The user approved the four core planning documents on 2026-12-17 (Africa/Lagos) and later authorised the implementation that now lives in this repository. The demo video and submission still require separate authorisation.

## 1. Status, scope, and source of truth

- **Project:** Cue — local-first, desktop-first route-state accessibility regression patrol and repair-triage tool for Night Shift.
- **Planning date:** 2026-12-17 (Africa/Lagos).
- **Selected planning architecture:** Tauri 2 Windows desktop app; React/TypeScript UI; local Node.js 22.18+ Omega worker; Tirion coding agent/repair worker; SonarQube Cloud quality gate.
- **Status:** Decisions below were selected under the user's explicit “you choose” delegation and approved as the current planning baseline through G9. Implementation and tests were authorised separately and now exist in this repository.
- **Observed worktree (2026-12-23):** the React/TypeScript UI, Omega workflow and workers (`src/omega/`), local API worker (`server/`), serverless status endpoints (`api/`), Tauri 2 host (`src-tauri/`), Night Shift driver (`scripts/nightshift.ts`) and 30 passing tests exist here, and SonarQube project `dr4ken-soul_Cue` is public with gate OK. The GitHub `assets/` directory contains the three section-background JPGs, the transparent Evidence/Audit foreground PNG, and the logo/favicon PNGs; their exact paths and use are mapped in `FRONTEND_SPEC.md`.
- **Current authorisation:** implementation, installs, builds, tests, the Groq provider, the Sonar project and analysis, the Vercel deployment and pushes to `origin/main` are authorised. The Windows CI build, demo video, feedback form and submission were also done with authorisation on 2026-12-23.
- **Event constraint (official rules/schedule rechecked 2026-12-17 Africa/Lagos):** planning may happen beforehand, but project code, agents, and the SonarQube project must be created during the Dec 17–23, 2026 IST event. The submission cutoff is Dec 23, 11:59 PM IST = **7:29 PM WAT (Africa/Lagos)**. No code from the deleted prototype may be reused. Recheck the official countdown before submission; see links in §14.

### Decision/evidence labels

- **User-approved** — explicitly stated by the user.
- **Delegated planning choice** — assistant choice made because the user asked the assistant to choose; included in the consolidated G9 document review, not a separate decision prompt.
- **Observed** — confirmed in the repository/environment.
- **Research-backed** — confirmed in current primary documentation; not a Cue test result.
- **Open dependency** — needs external access, explicit consent, or real implementation/test evidence.
- **Sample** — illustrative content only; not an actual run or finding.

## 2. Product boundary and intended outcome

### 2.1 Product statement

**Cue Night Shift** is an overnight developer chore: inspect an explicitly approved web-project route-state manifest, identify evidence-backed accessibility regressions, combine those observations with approved SonarQube issues, and produce bounded repair candidates. Omega coordinates the durable agent workflow; Tirion writes every candidate code change; tests and the unchanged SonarQube quality gate decide whether a patch can be called verified. A human remains in control of promoting changes to protected main.

**Primary user (delegated planning choice):** a developer/QA owner responsible for a web application who wants route-state accessibility regressions triaged and repair candidates prepared overnight, with traceable evidence and a safe morning handover.

**First target (delegated planning choice):** Cue's own newly built UI and route-state manifest for dogfooding. Future runs may target another local web project or explicitly allowlisted hosted web origin. Do not use employer data, credentials, production secrets, or unapproved target content.

### 2.2 Core job and boundary

| Cue should do | Boundary / must be explicit | Not in the first release |
|---|---|---|
| Patrol route states described in a reviewed manifest; keep stable IDs and evidence. | Target origin, file scope, browser actions, and any page content sent to a model must be disclosed and bounded. | Unrestricted crawling, arbitrary desktop-window control, or silently following external links. |
| Collect deterministic accessibility observations and approved SonarQube issues. | Automation is evidence for human review, not a WCAG conformance verdict. Sonar is a code-quality gate, not an accessibility score. | Compliance score, badge, “win probability,” or all-clear claim. |
| Let Omega triage and hand each code change to Tirion in an isolated worktree. | Only candidate patches; no code promotion before tests and Sonar pass. Main/remote changes require user authorization. | Autonomous push/merge to protected main or destructive target changes. |
| Produce a traceable local Evidence Folio / Morning Report. | Local-first does not mean encrypted, offline, or zero network; model/provider and Sonar traffic must be disclosed. | Cloud sync, account system, report upload, or remote storage by default. |
| Save durable workflow progress and resume after interruption. | Resume validates run, manifest, task identity, and last completed step; no completed task may be repeated silently. | A fake six-hour loop, padded tasks, or synthesized logs. |

### 2.3 Night Shift outcome

The event requires a public project with an open-source license, a Tirion-built project, agents running on Omega, a passing main-branch SonarQube quality gate, an unattended six-hour run with logs, a real pull-the-plug recovery, and a demo no longer than three minutes. The official scorecard rewards Tirion+Sonar use, Omega roles/durable handoffs, collaboration between the two tools, a real/trustworthy chore, and the demo. Cue's repair loop is chosen to align with the “Omega reads Sonar issues → delegates each code change to Tirion → gate before promotion” pattern. The current statuses and score weights live in `CLAUDE.md` and `BUILD_GUIDE.md`.

A successful traversal or green Sonar gate is **not** proof that the target is accessible. The report must separate code-quality status, route-state observations, candidate fixes, human review, coverage gaps, and workflow completion.

## 3. Selected system architecture

### 3.1 Selected component map (not implemented)

```text
Cue Windows desktop app — Tauri 2 / WebView2 (not implemented)
  ├── React + TypeScript UI
  │    ├── Welcome/Overview
  │    ├── Setup + explicit route-state manifest
  │    ├── Night Shift run / route-state inspector / Route Trace
  │    ├── Patch Review + Sonar gate status
  │    └── Evidence Folio / Morning Report + Recovery Review
  ├── Tauri host: narrow local filesystem/process boundary
  ├── local Omega worker: Node.js >=22.18, durable workflow + 3 role-scoped agents
  │    ├── Scout: route-state observations + approved Sonar issue intake (read-only)
  │    ├── Triage: evidence-linked task selection and bounded handoff
  │    └── Verifier/Reporter: tests, Sonar result, recovery, Morning Report
  ├── Tirion CLI: project coding agent + delegated patch worker in isolated worktree
  ├── local run store: manifest revision, event log, artifacts, checkpoint, report
  └── local browser automation: approved web target only

External boundaries (not connected/approved)
  ├── chosen model provider or local model (exact choice/payload/consent open)
  ├── required SonarQube Cloud public project (not created; no scan/upload approved)
  └── explicitly allowlisted web target (no target access approved)
```

### 3.2 Why this form was selected

- It fits the already approved desktop-first Windows direction and supports genuine native UI capture.
- Tauri uses WebView2 on Windows; its official WebDriver documentation describes a WebdriverIO route that supports Windows. This makes native E2E plausible, not proven.
- React/TypeScript lets the UI and Omega integration share a language ecosystem while the Tauri host retains a narrow desktop boundary.
- A local Omega process supports the local-first product boundary and makes durable workflow/log/checkpoint behavior visible.
- The initial target is a web project, because Cue's job is route-state accessibility patrol; arbitrary desktop-app testing would broaden the scope without improving the core demo.
- **Risk:** Omega describes Windows support as partial. The first implementation spike must validate its workflow persistence, child-process handoff to Tirion, and restart behavior on the actual Win11 target. Do not mark the platform compatible by inference. If the spike fails, pause and seek approval before adding WSL2/Linux-container architecture.
- **Build constraint:** Tauri Windows development requires the Microsoft C++ Build Tools, WebView2, and Rust. Build only on an authorized Windows environment; the current Linux workspace is not evidence for the Windows product.

### 3.3 Patch trust model

```text
Approved manifest + local project
   → Omega Scout (read-only patrol / approved Sonar intake)
   → Omega Triage (dedupe + bounded task + evidence links)
   → Tirion CLI worker (dedicated worktree, scoped files)
   → project tests + route-state checks + unchanged Sonar quality gate
       ├── pass: mark candidate verified; save diff/report; promotion only after authorization
       └── fail: preserve attempt, allow at most one bounded retry, then stop/report
```

No code reaches protected main before the Sonar gate passes. No automatic remote push or merge is authorized. For later judging, a local review branch may demonstrate a passing, gated candidate; promotion to main still requires explicit user authorization.

## 4. Users, permissions, and trust model

| Actor | Intended authority | Must not happen implicitly |
|---|---|---|
| Developer/QA operator | Select local project and target, approve manifest/scope, start/stop/resume, review evidence and candidate diff, decide promotion. | Send code, target content, reports, or credentials to a provider without exact disclosure and consent. |
| Omega Scout | Read approved manifest/target and produce route-state observations; read only the approved Sonar issue scope. | Edit project code, access unlisted origins, or call unapproved APIs. |
| Omega Triage | Deduplicate findings and create bounded work items linked to evidence. | Convert uncertain model output into a confirmed violation or broaden task scope. |
| Omega Verifier/Reporter | Run approved checks, gate promotion on test/Sonar result, save event log/report/checkpoint. | Weaken a quality gate, hide failed attempts, or publish/merge. |
| Tirion CLI worker | Write a requested change in the designated worktree under approved permissions. | Write outside the project scope, read unapproved secrets, or bypass verification. |
| SonarQube Cloud | Analyze the public project after payload approval. | Receive private source or analysis data before consent. |

**Proposed permissions:** target-origin allowlist; project-scoped filesystem/worktree; shell/process permissions only for approved tools; no broad filesystem or credentials; only disclosed provider/Sonar endpoints; an explicit safe-stop. The precise sandbox mode, provider, endpoint list, and permissions must be checked on the actual selected versions.

## 5. Information architecture

These are chosen planning surfaces for G3, not implemented routes.

| Surface | Purpose | Key contract |
|---|---|---|
| Welcome / Overview | Explain the nightly chore and point to the real Quickstart. | Centered editorial hero; one CTA only when public Quickstart exists; authentic Patrol UI beneath headline. No separate marketing website is in the MVP. |
| Setup / Manifest | Choose the local project, target, origin allowlist, and route-state manifest. | Review scope before start; no auto-crawl or unlisted origin. |
| Night Shift | Start and review a durable run. | Show truthful lifecycle state, current task, completed/pending scope, and safe stop. |
| Route-state index + inspector | Review one stable route/state and its observation. | Same stable ID drives list, inspector, trace, and evidence links. |
| Route Trace | Understand ordered agent, tool, test, and checkpoint events. | Source/actor and failures explicit; never fabricate activity. |
| Patch Review | Inspect Tirion-authored diff, changed files, tests, and Sonar gate. | Candidate cannot be called verified until checks pass; no merge before gate. |
| Evidence Folio / Morning Report | Receive the morning handover with provenance and links. | What ran, what changed, what passed/failed, gaps and human follow-up; no score. |
| Recovery Review | Inspect a stopped run and choose safe resume. | Validate checkpoint/manifest; preserve completed work; no silent restart/reset. |

### 5.1 Section and brand assets

Use `assets/cue-hero-bg.jpg`, `assets/cue-route-patrol-story.jpg`, and `assets/cue-evidence-audit-bg.jpg` as section backgrounds, and `assets/cue-evidence-audit-foreground.png` as the separate transparent Evidence/Audit foreground cutout. Use `assets/cue-logo.png` directly as the transparent black symbol in the primary header and `assets/cue-favicon.png` as the symbol-only browser favicon. If Tauri/Windows requires native app-icon sizes/formats, the delegated technical export choice (not a separate user-confirmed brand decision) is to produce the required size/format variants from the existing square favicon artwork, preserving its baked-in warm-paper tile and symbol. This is only an export-source instruction; do not redraw/derive a new symbol or add a background to the transparent header logo. Do not substitute the foreground cutout for a section background; detailed placement and accessibility are defined in `FRONTEND_SPEC.md`.

## 6. Main workflow contracts

### 6.1 Configure and preflight

```text
Choose local project and approved target (first dogfood target: Cue's local UI on loopback)
  → select/create explicit route-state manifest
  → validate stable IDs and allowed origins/actions
  → disclose local storage, model/provider, telemetry, Sonar scope, and estimated cost
  → review patrol + repair scope and non-destructive permissions
  → start only after validation and user confirmation
```

The first demo target is Cue's own new UI on loopback, with its manifest and code authored during the event. It is real first-party code, not a pre-existing/recycled sample. No employer code, data, or secrets. The first-release target type is a web project; native desktop targets are out of scope.

**Selected manifest contract:** a versioned local JSON file with a manifest ID/schema version, a target alias and exact origin allowlist (scheme + host + port; no wildcard), and ordered route-state records (`id`, human label, path, and an optional constrained setup-action list). Setup actions are limited to navigation and read-only UI actions such as opening a local tab/disclosure; no form submission, authentication, upload, delete, purchase, or external-origin following. Screenshots are off by default; a user must enable capture explicitly for the manifest. Store exact target URLs locally only; logs/reports use stable IDs and labels, omit query strings/fragments, and never include route/page content or screenshots in a model prompt by default.

### 6.2 Night Shift patrol and triage

1. Load the exact manifest revision and target allowlist; record their hashes.
2. Omega Scout visits only listed route states using the documented action recipe and approved browser automation.
3. Record deterministic accessibility observations and evidence references separately from model-generated interpretations.
4. Read SonarQube issues only if the public project and exact API/payload are approved.
5. Omega Triage links each candidate task to the route-state/evidence/Sonar issue; deduplicates without altering the raw observation; defers uncertain or unsafe work.
6. Store each task as a durable, stable ID with status and retry count.

### 6.3 Tirion repair and Sonar gate

1. Omega hands every code change to Tirion CLI as a bounded work request; Tirion is also used to build the new contest code.
2. Run Tirion only in a dedicated branch/worktree with the approved file scope and sandbox permissions.
3. Run project tests and route-state checks; send the approved analysis to SonarQube Cloud only after separate consent.
4. Mark the candidate **verified** only when the relevant tests pass and the unchanged event Sonar gate is green.
5. If checks fail, preserve the first result; allow at most one retry for a recoverable failure, then stop and report.
6. Keep merge/push/promotion behind explicit user authorization. No code is merged before Sonar passes.

A Sonar pass concerns code-quality policy, not WCAG conformance. A route-state observation is not a confirmed defect until the stated evidence/review conditions are met.

### 6.4 Checkpoint and pull-the-plug recovery

The durable checkpoint must identify run ID, manifest hash/revision, target, queue/task IDs, completed IDs, current step, attempt count, and schema/runtime version. On restart, Omega validates checkpoint identity and resumes at the next unfinished step. The product must preserve completed logs and not duplicate a patch/task or evidence item. The demo stops Cue mid-task, restarts it, and shows the actual resumed task ID.

### 6.5 Six-hour unattended run

Run a legitimate repeated patrol/repair queue against the approved Cue project/target. A documented schedule may revisit the manifest and process new work. Logs must distinguish useful work, unchanged checks, waiting, failure, and recovery. A heartbeat or sleep interval alone is not progress. If the approved target has no work, report no actionable issue; do not seed fake work or claim activity.

## 7. Data ownership and selected planning schema

The records below are the selected planning schema. Implementation must preserve these fields/invariants; the exact TypeScript/Rust types and migration test are implementation work, not missing product decisions.

| Entity | Selected starting fields | Source of truth | Sensitivity |
|---|---|---|---|
| Project/target | project ID, display alias, local repository root, exact origin, allowlist, branch/ref | User selection | Source and origin may be private. |
| Manifest | schema version, manifest ID, target alias/origin, ordered route-state IDs/labels/paths, constrained setup actions, capture setting | User-approved local JSON manifest | Can reveal internal routes/test data; never contains secrets. |
| Run | run ID, manifest hash, target hash/ref, OS/runtime/app/tool versions, start/end, run lifecycle state | Local run store | Metadata and target details. |
| Observation | route-state ID, deterministic check/source, result category, timestamp, evidence refs, uncertainty, human disposition/reviewer/time | Local run store | Raw DOM/page text is excluded by default; optional captures are local and consented. |
| Sonar issue | issue key/rule/status, file/line, severity as Sonar reports it, gate context | Approved Sonar result | External report metadata/source scope. |
| Work item | stable ID, source observation/Sonar issue IDs, bounded file scope, assigned agent, status, attempts | Omega durable workflow | Source context may enter a separately approved model prompt. |
| Patch candidate | worktree/branch ref, diff hash, changed files, tests, Sonar status, review/promotion status | Local repository/worktree | Actual source diff. |
| Trace event | sequence, timestamp, actor/agent/tool, task/route ID, redacted action summary, result, checkpoint ref | Append-only local `events.jsonl` | No prompt, credential, page text, query string, or screenshot by default. |
| Checkpoint | run/manifest hash, workflow cursor, completed/pending IDs, active task, schema/runtime version | Omega durable workflow plus local checkpoint export | Resume state. |
| Morning Report | scope, route coverage, tasks, changes, quality gate, gaps, evidence links, redaction note | Derived from real records | Summary can disclose project details; omit sensitive URLs/content. |

### Data invariants

1. Every observation and patch links to a stable manifest revision and target.
2. Tool/model/human sources are distinguishable; raw observation is not overwritten by a later interpretation.
3. Counts/statuses are derived from real records. No compliance percentage or invented progress.
4. The current selection is one stable ID across list/inspector/trace/report.
5. Resume verifies run/manifest/target identity before continuing and never silently repeats completed work.
6. Candidate patches cannot be called verified until project tests and the unchanged Sonar gate pass.
7. Query strings and fragments are excluded from logs/reports. Default UI/log/report content uses a target alias, route-state ID, and user-provided label; path disclosure is an explicit local reveal.
8. Raw prompts, credentials, DOM/page text, and screenshots are not recorded or sent to a model by default. Screenshot capture is off unless explicitly enabled in a reviewed manifest; any capture stays local unless separately approved for transfer.
9. Exports and deletion are explicit and scoped. No cloud sync is assumed.

## 8. Integrations and exact data-flow gates

| Integration | Selected role | Data potentially sent/received | Current status / approval needed |
|---|---|---|---|
| Tirion | Build the project during the event; runtime coding worker invoked by Omega (headless `tirion --prompt` is an official documented path). | Prompt, source/context, tool results, test output, and diff may go to the selected model provider. Tirion usage telemetry is separate; a sent session trace can include prompts, answers, commands, file contents, and images. | Role selected; no install/call/model/provider approved. Disclose model, exact files/context, telemetry/traces, and cost first. |
| Omega | Run durable Scout/Triage/Verifier-Reporter team; manage schedule, handoffs, retries, checkpoints, and logs. | Work items, route observations, Sonar issues, and tool outputs may enter model prompts/provider calls. CLI/TUI telemetry is separate. | Role selected; no install/run/provider approved. Use Node >=22.18; Windows support is partial and needs a real spike. |
| SonarQube Cloud | Required public event quality gate and approved issue intake. | Analysis from project source/config, scanner report/metadata, issue list, and gate result. Exact scanner payload/exclusions must be shown before consent. | Selected as the required event integration; no project/connection/scan/upload approved. Create it during the event only after approval. |
| WebdriverIO + Playwright/axe | WebdriverIO Tauri service drives the native Cue UI; Playwright/axe checks the explicit web target/route states. | UI actions, test artifacts, and scoped browser observations. | Selected test split for planning; no install/test. First dogfood target is loopback-only; later origins require explicit allowlisting. |
| Local model provider | Reduce data egress if an available local model meets quality/time needs. | Local only if model truly runs locally; model/tool outputs remain local unless other services receive them. | Preferred privacy fallback, not selected because hardware/model capability is unknown. No call approved. |

### Disclosure before any external call/upload

Before Tirion/Omega model use, Sonar scan, or other transfer, show the user the service/provider/project; exact files, fields, prompts, target content, traces, and exclusions; endpoint and visibility; retention/deletion; telemetry/traces; permissions; cost; and failure/retry behavior. A generic “local-first” statement or tool telemetry toggle is not consent to send source to a model provider.

## 9. Local storage, offline, and recovery

- **Selected storage default:** versioned local JSON manifest; a per-run folder containing append-only `events.jsonl`, Omega durable workflow state/checkpoint, local evidence references, and `morning-report.md`. Store under the OS per-user Cue data directory, outside the checked-out source tree; keep the dedicated patch worktree separate. No remote store or cloud sync in the MVP. Confirm Omega's supported local persistence adapter in the early feasibility spike.
- **Offline:** reading previously captured evidence works locally. A new patrol may need the approved local target; Tirion/Omega model work or Sonar verification may need separately approved providers. Show the exact unavailable dependency and never fake success.
- **Retention/deletion:** no automatic purge by default. The user may delete a selected run after a confirmation that lists its logs, evidence, trace, report, and checkpoint. Patch worktrees/branches are not removed by run deletion; they require a separate explicit cleanup confirmation. If storage becomes low or a write fails, stop safely at the last confirmed durable record and report uncertainty.
- **Export:** explicit local export of a selected report/evidence set to a user-chosen folder; show the exact file list and redactions before writing. Exclude source, prompts, full URLs, screenshots, and page content unless individually selected and previewed. No automatic network upload or clipboard export.
- **Secrets:** never store tokens in manifest, frontend, logs, screenshot, Git history, or URL. Use a reviewed local secret mechanism only after providers are chosen.
- **Encryption:** no encryption-at-rest guarantee is approved. Local-first is not equivalent to encrypted or isolated.
- **Resume:** require run/manifest/target match; mismatched or corrupt checkpoints block continuation and remain available for review.

## 10. Failure, retry, and lifecycle behavior

The following labels and transitions are the selected UI/data contract; the remaining work is implementation and evidence, not an unanswered product choice.

### Lifecycle labels

| Dimension | Selected states | Meaning/transition rule |
|---|---|---|
| Run | `Draft` → `Ready` → `Running` → `Stopping` → `Complete` / `Complete with gaps` / `Canceled`; abrupt termination → `Interrupted`; unrecoverable execution failure → `Failed`. | `Ready` requires preflight. `Complete` means every scheduled manifest record reached an observation with no operational gaps; it does not imply accessibility. `Complete with gaps` preserves blocked/error/unavailable/skipped scope. `Canceled` follows a safe user stop. `Interrupted` opens Recovery Review; after checkpoint validation, resume is always an explicit user choice. No pause or silent auto-resume. |
| Route visit | `Pending`, `In progress`, `Observed`, `Blocked`, `Error`, `Unavailable`, `Skipped`. | `Observed` means an observation was recorded, not a positive accessibility result. A skipped/blocked/unavailable route carries a reason and remains in coverage counts. |
| Human disposition | `Not reviewed`, `Confirmed issue`, `No issue confirmed`, `Needs follow-up`, `Cannot determine`. | Any disposition other than `Not reviewed` is a separate human record with reviewer/time/note; it never edits the raw observation. |
| Evidence | `Not captured`, `Available`, `Missing`, `Redacted`, `Capture failed`. | Screenshots are off by default. Artifact availability is not proof of correctness or conformance. |
| Patch candidate | `Queued`, `Assigned to Tirion`, `Changes returned`, `Tests running`, `Sonar running`, `Unverified`, `Failed`, `Verified candidate`, `Rejected`, `User-approved promotion`. | Test and Sonar statuses remain separate. `Verified candidate` requires tests and unchanged Sonar gate pass. Promotion is a separate human-authorized action; no automatic push/merge. |

Runs are written in manifest order. No filter/sort state may hide blocked, errored, unreviewed, or skipped records. The event log is append-only; corrections create new events rather than rewriting history.

| Condition | Required behavior (selected) | Implementation evidence to capture |
|---|---|---|
| Invalid/unsafe manifest | Preflight blocks before target action and identifies the exact row/field. | Schema validation tests, no-navigation assertion. |
| Target unavailable/disallowed | Preserve prior evidence; mark only the affected route blocked/unavailable; no origin substitution or silent retry. | Browser/network trace and route-state record. |
| Tirion/Omega/provider failure | Safe stop; preserve completed work and error class; no silent provider/tool substitution. A deterministic local stub is for wiring tests only, not real findings. | Tool/provider version, trace, checkpoint, exact failure. |
| Project test or Sonar gate fails | Candidate stays unverified; preserve every attempt. Permit at most one retry for a recoverable verification failure; never alter the event gate. | First and retry diffs/results; unchanged gate configuration. |
| Partial patch or unsafe diff | Isolated candidate is not promoted; mark blocked/unverified and keep it available for human review. | Changed-file list, diff, protected-path check. |
| Process crash/interruption | Persist durable cursor/checkpoint; show Recovery Review on restart and wait for explicit resume/new-run/inspect choice. Never auto-resume. | Before/after checkpoint and task IDs; crash-window test. |
| Low storage/permission denied | Stop before the next work item; report the last confirmed durable record and any uncertainty. | Fault-injection result and retained evidence inventory. |
| Six-hour run has no actionable tasks | Record real no-change checks and waiting states; do not create synthetic work or claim progress. | Schedule, timestamps, route/task records. |
| Private content encountered | Raw page/DOM content, credentials, query strings and prompts stay out of logs/reports by default; screenshot capture stays off unless explicitly enabled. Any capture remains local pending separate review/transfer approval. | Network/log inspection and capture setting; no claim of automatic redaction without a tested implementation. |

## 11. Platform and accessibility plan

| Platform | Role | Requirement/status |
|---|---|---|
| Windows 11 x64 24H2+ | Primary native app build/E2E/capture and first Omega feasibility spike. | User-approved target; no host/session accessed. Tirion process-container behavior is available on this OS family when the required environment supports it; verify actual `tirion doctor`/sandbox behavior. |
| Windows 10 x64 22H2 | Compatibility-only. | User-approved scope; no host/session accessed; not a security-support promise. Tirion uses weaker restricted-token isolation before Win11 24H2; do not equate the two. |
| Narrow screens | Review-only. | User-approved; no setup, edit, run, stop, resume, or promotion actions. |

Accessibility verification targets WCAG 2.2 AA-oriented practice where applicable, but automation alone is not conformance. Use semantic route index, inspector and trace; keyboard, screen-reader, zoom/reflow, contrast, reduced motion, and actual Windows WebView tests.

## 12. Tool/version decisions (selected for planning; install later)

| Tool | Selected planning role | Current research snapshot | Status |
|---|---|---|---|
| Tauri 2 + WebView2 | Windows desktop shell. | Tauri WebDriver/WebView2 documentation supports a native Windows E2E route; Windows build needs C++ Build Tools, WebView2, and Rust. | Linux debug shell builds and launches; native Windows x64 installers build in CI on Windows Server 2025. |
| React + TypeScript | Frontend UI and shared types. | Fits Tauri UI and TypeScript Omega ecosystem. | Selected for planning; no packages installed. |
| Node.js >=22.18.0 | Omega runtime. | Current Omega docs list this runtime minimum. | Selected floor; exact runtime pin at implementation. |
| Omega TypeScript libraries (`@future-agi/omega-core`, `@future-agi/omega-sdk`, `@future-agi/omega-memory`) | Durable agent team. | Official Night Shift quickstart lists these packages; do not install packages under the `@omega` scope. | Role selected; no install/run. Windows support partial. |
| Tirion CLI/Desktop | Coding agent and delegated repair worker. | Event docs describe Tirion and headless `tirion --prompt`; current privacy/sandbox docs reviewed. | Required by event; no install/use/model selected. |
| WebdriverIO Tauri service | Native app E2E. | Official service supports Windows, Linux, macOS; test plugins are optional and require review. | Not used: the native check uses Windows UI Automation instead (`scripts/native-e2e.ps1`). |
| Playwright + axe-core | Web-target route-state patrol and automated checks. | Automation is partial evidence; manual checks required. | Selected for planning; not installed or tested. |
| SonarQube Cloud | Required public repo quality gate and issue intake. | Event requires a public SonarQube Cloud project link and a passing main-branch gate. | Selected event integration; no project, scan, or upload approval. |
| MIT License | Project license. | OSI-approved; permissive and low-friction. | Selected under user delegation; confirm ownership and notices before publishing. |

## 13. Open dependencies (not unanswered product choices)

The G9 baseline approval is recorded on 2026-12-17 (Africa/Lagos). The following are separate implementation, authorization, or evidence dependencies—not unanswered planning choices:

1. **UI assets:** use the three background JPGs, separate transparent foreground PNG, transparent logo PNG, and favicon PNG at the exact paths and roles in `FRONTEND_SPEC.md` §11; apply the specified foreground/background placement in the UI.
2. **Event-window work:** project code, agents, and the SonarQube project must be created during the event. Never reuse the deleted prototype or its artifacts.
3. **Windows (mostly resolved):** GitHub's Windows Server 2025 runner builds the native x64 MSI and NSIS installers and passes the test suite, and a Windows 11 runner (build 26200, ARM64) installs the x64 build and passes a native UI Automation check (`.github/workflows/windows-build.yml`, `evidence/windows11/`). An x64 runner (Windows Server 2025, build 26100) also passes the native check and an automated NVDA check (`evidence/accessibility/`). A Windows 11 desktop on x64 hardware and Windows 10 22H2 remain unverified.
4. **Model/provider (resolved):** Groq is the approved provider with a deterministic local fallback. Its free-tier per-minute token cap blocked all 24 Tirion attempts in the six-hour run because Tirion was launched from the repository root (10207 tokens per request). Tirion now runs in a scoped workspace (about 4.5K tokens) and completes.
5. **Sonar (resolved):** public project `dr4ken-soul_Cue` exists and its gate returns OK through `/api/sonar-status`.
6. **Implementation authorisation (resolved):** the user authorised the implementation now in this repository.
7. **Real tests/evidence:** the Sonar gate, the six-hour run and the automated pull-the-plug test exist. The demo and submission are done. A Windows 11 native check, a live pull-the-plug capture and a Tirion repair that passed tests and the Sonar gate were added after the submission. Keyboard, axe and NVDA checks were automated. Windows 10, a Windows 11 desktop on x64 hardware and a human screen reader pass remain outstanding. A native still is supporting evidence only, not a separate event requirement.

## 14. Research references (current planning basis, not Cue test results)

- Night Shift official rules, deadline, schedule, workflow, judging scorecard, and “Good/Better/Best” tool cooperation: https://www.wemakedevs.org/hackathons/nightshift, https://www.wemakedevs.org/hackathons/nightshift/rules, and https://www.wemakedevs.org/hackathons/nightshift/schedule
- Tirion Windows sandbox and privacy/telemetry: https://www.tirioncode.com/reference/sandbox/windows/ and https://www.tirioncode.com/reference/security/telemetry-and-feedback/
- Omega current repository, install, and runtime details: https://github.com/future-agi/omega and https://github.com/future-agi/omega/blob/main/docs/public-docs/get-started/installation.md
- Tauri WebDriver, prerequisites, and WebView2: https://v2.tauri.app/develop/tests/webdriver/, https://v2.tauri.app/start/prerequisites/, and https://v2.tauri.app/reference/webview-versions/
- GitHub Actions hosted-runner labels, six-hour job limit, and security guidance: https://docs.github.com/en/actions/reference/runners/github-hosted-runners, https://docs.github.com/en/actions/reference/limits, https://github.com/actions/runner-images, and https://docs.github.com/en/actions/security-guides/security-hardening-for-github-actions
- Windows Sandbox edition/default network/clipboard guidance: https://learn.microsoft.com/en-us/windows/security/application-security/application-isolation/windows-sandbox/ and https://learn.microsoft.com/en-us/windows/security/application-security/application-isolation/windows-sandbox/windows-sandbox-configure-using-wsb-file
- OSI MIT license: https://opensource.org/licenses and https://opensource.org/licenses/mit-license.php
- SonarQube Cloud GitHub analysis and Vortex: https://docs.sonarcloud.io/advanced-setup/ci-based-analysis/github-actions-for-sonarcloud/ and https://docs.sonarsource.com/sonarqube-cloud/administering-sonarcloud/ai-features/sonar-vortex
- WCAG and axe-core: https://www.w3.org/WAI/standards-guidelines/wcag/ and https://github.com/dequelabs/axe-core

## 15. Blueprint handoff check

- [x] User approved `CLAUDE.md`, `APP_BLUEPRINT.md`, `BUILD_GUIDE.md`, and `FRONTEND_SPEC.md` as the planning baseline (G9); delegated defaults were not separately re-opened. The current user-requested asset/design updates are documentation-only and are not a new G9 re-review.
- [x] New project code, agents, and SonarQube project are created within the official event window; no prototype content is reused.
- [x] Exact local/model-provider/Sonar payload, telemetry, cost, and permissions are disclosed before any connection or call.
- [ ] Windows access route and exact target builds are available.
- [ ] First Tirion/Omega checkpoint-and-worker spike succeeds before the full app is built.
- [x] Manifest, findings, patch, evidence, checkpoint, and retention contracts are implemented and tested.
- [ ] No code, claim, score, security guarantee, or test result is fabricated.
- [x] User separately authorises implementation, service actions and remote changes (submission was authorised and done on 2026-12-23).
- [x] Implement the section backgrounds, transparent foreground cutout, logo, and favicon at the exact paths in `FRONTEND_SPEC.md`; verify responsive composition, text legibility, and image loading.
