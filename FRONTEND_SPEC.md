# Cue — Frontend & UX Specification

> **G9 PLANNING BASELINE APPROVED; FRONTEND IMPLEMENTED.** The Cue frontend now lives in `src/` and follows the UX contracts, delegated copy defaults and visual system recorded here. Event acceptance status is tracked in `CLAUDE.md`; the app has been launched and captured on Windows 11 (`evidence/windows11/`).

## 1. Document purpose and status

This file owns the UI: screen hierarchy, content, visual direction, interaction behavior, responsive rules, and accessibility requirements. `APP_BLUEPRINT.md` owns product/architecture/data contracts; `BUILD_GUIDE.md` owns phases and verification; `CLAUDE.md` owns authority, decisions, and the canonical gate ledger.

### Status labels

- **User-approved** — explicitly directed by the user. Keep unless the user changes it.
- **Delegated planning choice** — a concrete default selected because the user explicitly delegated the decision; included in the G9-approved baseline, not misattributed to the user.
- **Observed** — confirmed in the repository/environment, not a design approval.
- **Research-backed** — supported by current external documentation, not a successful Cue test.
- **Open dependency** — requires external access, explicit consent, an external decision, or real implementation/test evidence. Explain the exact dependency; do not use it for a product choice the user delegated.
- **Sample** — illustrative content only; never evidence of an actual run.

### Current front-end status

- **Planning date:** 2026-12-17 (Africa/Lagos).
- **Observed (2026-12-23):** seven UI surfaces exist in `src/components/` (Welcome, Setup, Night Shift, Patch Review, Evidence Folio, Recovery Review and the Header) and `src/App.tsx` routes between them. The current Cue GitHub `assets/` directory contains three section-background JPGs, the separate transparent foreground PNG, a transparent logo PNG, and a symbol-only favicon PNG; exact paths and roles are mapped in §11.
- **User-approved:** local-first, desktop-first route-state patrol; Windows 11 x64 primary and Windows 10 22H2 x64 compatibility-only; narrow screens review-only; Evidence Folio / Route Trace design direction; exact conditional Quickstart CTA; use the black Cue symbol as the brand mark and use the symbol alone for the favicon; no compliance score or badge.
- **Delegated planning choices:** one Tauri 2 Windows desktop app (no separate hosted marketing site in the MVP); React/TypeScript UI; explicit-manifest route-state workflow; overnight triage with bounded Tirion fixes and Omega orchestration; selected surface map, state vocabulary, privacy defaults, visual tokens, primary header lockup, and native-icon export treatment below. The primary header pairs the black symbol with a separate “Cue” wordmark for a more polished, recognizable brand presentation; the favicon remains symbol-only. If the Tauri shell requires native icon sizes/formats, use the existing square favicon artwork as the export source and preserve its warm-paper tile.
- **Section image assets:** use the three user-designated background JPGs in Cue GitHub `assets/`: `assets/cue-hero-bg.jpg`, `assets/cue-route-patrol-story.jpg`, and `assets/cue-evidence-audit-bg.jpg`. Use `assets/cue-evidence-audit-foreground.png` as the separate transparent foreground cutout in the Evidence/Audit story.
- **Brand assets:** use `assets/cue-logo.png` directly as the black, transparent symbol in the app header; pairing it with the separate live “Cue” wordmark is a delegated presentation choice. Use `assets/cue-favicon.png` as the symbol-only browser favicon with its baked-in warm-paper tile. If Tauri/Windows requires native app-icon size/format variants, the delegated technical choice—not a separate user-confirmed brand decision—is to export those variants from the existing square favicon artwork, preserving its tile and symbol. This is an export-source instruction only; do not redraw/derive a new symbol or add a background to the transparent logo.
- **Evidence/Audit foreground image:** `assets/cue-evidence-audit-foreground.png` is the selected 2048 × 2048 transparent PNG cutout of two overlapping manila folders. Place it as a separate foreground visual in the Evidence/Audit story, not as evidence of an actual Cue run and not as a section background.
- **Open dependencies, not unanswered design choices:** a Windows 11 desktop on x64 hardware and a Windows 10 session (the ARM64 Windows 11 and x64 Windows Server checks pass in CI), and a verified public Quickstart destination.
- **Implementation status:** implemented and authorised. `pnpm dev` serves the UI on port 1420 and `pnpm build` produces the web build.

## 2. Product and UX intent

Cue is intended to help a person review accessibility across **route states**, not just the initial page load. The interface should make clear:

1. **What was selected or visited?** A stable route-state identity and readable label.
2. **What happened?** An observation, tool action, error, interruption, or human review—with source and time where available.
3. **What evidence supports the record?** A linked local artifact and its actual capture conditions, or an honest statement that evidence is missing.
4. **What remains uncertain or incomplete?** Blocked routes, missing evidence, unanswered review, tool limitations, and recovery state.
5. **Where does the data go?** The current local-first boundary and any separately approved external transfer.
6. **What happened to a repair candidate?** Show the source issue, Tirion handoff, actual diff, test outcome, Sonar gate, and whether a human has authorized promotion.

### Non-goals and prohibited implications

- No compliance percentage, “92/100” win probability, green success badge, or invented performance KPI.
- No claim that an automated observation is a confirmed accessibility defect or a finding of WCAG conformance unless the evidence and review support that exact claim.
- No implication that a completed traversal means a target is accessible or that every route/state was covered.
- No fake test results, generated proof, synthetic screenshots presented as a real patrol, or unlabelled fixture data.
- No cloud sync or default upload is implied by the local-first concept. SonarQube Cloud is a separate, explicitly disclosed contest integration and remains unconnected until the exact payload is approved.
- Do not invent or redraw a brand symbol. Use the black Cue symbol. The delegated primary-header treatment pairs it with a separate “Cue” wordmark in that header only; keep other compact placements and the favicon symbol-only, with no text or project name.
- No hiding errors or blocked coverage behind reassuring color, a headline statistic, or an ambiguous “Complete” state.

## 3. Audience and first-task contract

**Delegated planning choice:** the primary user is a developer/QA owner responsible for a web project. The first task is to run an overnight route-state accessibility regression patrol, review evidence-backed candidate issues, and receive safe draft repairs with tests and SonarQube status in a Morning Report.

**First-use flow:** select the project and target → review the explicit manifest and allowed origins/actions → preflight → start the Omega Night Shift → inspect route-state observations and Sonar issues → review Tirion-authored patch candidates → inspect verification and gate results → read the Evidence Folio/Morning Report → resume safely if interrupted. AI may suggest manifest additions, but does not execute an unapproved route or change.

This is a planning default chosen at the user's request to optimize for Night Shift's scorecard; the user may request a later planning correction. The UI should not depend on color vision, pointer precision, prior knowledge of tool names, or an assumption that the user knows “route state,” “checkpoint,” “Sonar gate,” or “evidence provenance.” Explain terms at first use or provide concise help text.

## 4. Decisions and design-gate status

The status below is a design-specific view of the canonical ledger in `CLAUDE.md`. G9 records the user's approval of the four core files as the planning baseline, not a request to re-decide every delegated choice. Implementation was authorised separately; G9 approval by itself is not event acceptance.

| Gate | Topic | Planning record | Separate implementation/evidence dependency |
|---|---|---|---|
| G0 | Product identity and design dials | Route-state patrol / Evidence Folio identity and `DESIGN_VARIANCE=4/5`, `MOTION_INTENSITY=1/5`, `VISUAL_DENSITY=3/5` are documented delegated defaults; included in the single G9 packet review. | UI implemented in `src/components/`; no formal content-density or usability review yet. |
| G1 | Audience, task, and success | Developer/QA owner; overnight route-state accessibility triage and bounded, Sonar-verified draft repairs with human promotion control are documented; included in G9. | Workflow implemented and exercised by the six-hour run; no external user validation yet. The outcome is an evidence-linked Morning Report with checks and gaps, not a compliance score. |
| G2 | Platform and product grammar | Tauri 2 Windows desktop, React/TypeScript, Win11 x64 24H2+ primary, Win10 x64 22H2 compatibility-only, and no hosted MVP are documented; included in G9. | Native Windows x64 build passes in CI (`.github/workflows/windows-build.yml`, run 51383456889 on Windows Server 2025, image windows-2025-vs2026): 30/30 tests pass on Windows and Tauri produces `Cue_0.1.0_x64_en-US.msi` and `Cue_0.1.0_x64-setup.exe`. Windows 11: run 51419363968 installs the NSIS build on Windows 11 Enterprise build 26200 (ARM64, running the x64 app under emulation) and passes a native UI Automation check on 4/4 surfaces (`evidence/windows11/`). On x64, the `windows-x64-native` job installs the build on Windows Server 2025 (build 26100, the Windows 11 24H2 code base) and passes the same check natively, and NVDA announces the landmarks, button names and level-1 headings (`evidence/accessibility/`). Not verified: a Windows 11 desktop on x64 hardware and Windows 10. |
| G3 | Information architecture and content | Welcome, Setup, Night Shift, route-state inspector/trace, Patch Review, Evidence Folio/Morning Report, Recovery Review, and conditional Quickstart CTA are specified; included in G9. | All seven surfaces are implemented and routed from `src/App.tsx`; the public Quickstart destination is not yet verified, so the CTA stays conditional. |
| G4 | Interaction contracts | Explicit manifest/action/origin scope, Omega triage, Tirion patch, tests/Sonar gate, durable checkpoint, explicit recovery, and no unapproved discovery/auto-merge are specified; included in G9. | Implemented; manifest, checkpoint, workflow and pull-the-plug recovery are covered by automated tests and a live `kill -9` resume. A Tirion candidate was promoted through review, tests and the Sonar gate (`evidence/repair/`), and one was reverted when the gate failed. |
| G5 | Composition and creative direction | Evidence Folio / Route Trace, centered hero, authentic Patrol UI below headline, distinct Route/Patrol and Evidence/Audit compositions, and paper/ink direction are user-approved in principle. The Evidence/Audit story uses a separate transparent foreground PNG in addition to its background JPG. | UI renders on Linux and on the deployed web build at https://cue-nightshift.vercel.app; no authentic Windows product capture yet. |
| G6 | Visual system and motion | Light-first palette, Newsreader/Inter/IBM Plex Mono, layout tokens, low motion, and moderate density are documented defaults; included in G9. | Contrast, font-license packaging, display scaling, screen-reader behavior, and native rendering are unverified. |
| G7 | Assets and authentic capture | Cue GitHub `assets/` contains the three section-background JPGs, the separate transparent Evidence/Audit foreground PNG, and the two brand PNGs; exact paths, roles, and placement are mapped in §11. | Assets are wired into the UI and served from `public/assets/`; authentic Windows product capture remains outstanding. |
| G8 | Technical plan and tools | Tauri 2 + React/TypeScript, local Node/Omega, Tirion coding role, MIT, and required public SonarQube Cloud path are documented planning choices; included in G9. | Groq is the configured provider with a deterministic local fallback; Sonar project `dr4ken-soul_Cue` exists with gate OK; Tirion 0.5.0.983 runs scoped repairs through Groq. |
| G9 | Final specification review | **Approved as the planning baseline on 2026-12-17 (Africa/Lagos)** for `CLAUDE.md`, `APP_BLUEPRINT.md`, `BUILD_GUIDE.md`, and `FRONTEND_SPEC.md`. | The approval does not reopen delegated choices; implementation was authorised separately and this update is not a new G9 re-review. |

## 5. Selected design direction and rationale

### User-approved concept and delegated visual defaults

- **Concept:** Evidence Folio / Route Trace.
- **Tone:** editorial and precise, like a carefully indexed field notebook; quiet confidence, not a marketing dashboard.
- **Palette direction:** light-first paper and ink.
- **Type direction:** Newsreader for editorial display; Inter for interface and reading text; IBM Plex Mono for IDs, technical metadata, timestamps, and traces.
- **Composition:** centered hero, one CTA, authentic Patrol UI immediately below the headline; Patrol and evidence/audit interiors should have distinct compositions rather than repeated generic cards.
- **UI treatment:** clear semantic list/table, inspector, and ordered trace; restrained surfaces and motion; inline SVG icons.
- **Brand presentation (delegated):** the primary header uses the black Cue symbol with a separate “Cue” wordmark; the favicon is symbol-only. Detailed contrast and background treatment are specified below. Use the section-image assets mapped in §11. The Evidence/Audit story includes transparent `assets/cue-evidence-audit-foreground.png` as a foreground cutout, separate from `assets/cue-evidence-audit-bg.jpg`.

### Logo, wordmark, favicon, and native app icon treatment

- **Primary Tauri app masthead (delegated presentation):** use the existing black symbol with a separate “Cue” wordmark immediately beside it. Set the wordmark in the established editorial type direction (Newsreader), as restrained live text—not custom lettering, not fused into or drawn inside the symbol. Use this paired lockup only in the primary masthead/header; keep compact placements symbol-only. If a separate website is authorized later, use the same lockup there without changing the current no-hosted-site MVP scope.
- **Transparent logo asset:** use `assets/cue-logo.png` directly, a black symbol on a transparent 1536 × 1024 PNG canvas. On the light-first paper surfaces, the black mark has strong contrast against `#F6F2E9` or `#FFFEFA`; do not add a background tile to the header logo.
- **Browser favicon:** use the supplied `assets/cue-favicon.png` unchanged as the square symbol-only icon on its baked-in warm-paper background (base color approximately `#FBF4E5`). It contains no wordmark, text, or project name; do not add another tile, recolor, or redraw it. If a browser/build tool requires smaller raster sizes, downscale this existing image only, preserving the symbol, proportions, clear space, and tile; verify the result at 16px and 32px.
- **Tauri/Windows native app icon (if required by the shell/platform):** the current product is a desktop app, not a hosted website. Do not assume a browser favicon has to be packaged as a separate native icon. If Tauri/Windows requires specific icon sizes/formats, the delegated technical choice (not a separate user-confirmed brand decision) is to export those variants from the existing square `assets/cue-favicon.png` artwork. Keep its baked-in warm-paper tile and existing symbol. This is an export-source instruction only; do not redesign, redraw, or derive a new symbol, and do not add a wordmark.
- **Dark or image-backed surfaces:** keep `assets/cue-logo.png` on the app's existing light/paper surface. Do not place the black symbol directly on dark/photo imagery or add a background tile to the transparent logo; if no suitable light surface exists, omit the mark there. Do not invent a reversed mark unless a matching approved asset is supplied.
- Preserve the approved symbol's silhouette and proportions. Do not add outlines, shadows, gradients, or extra initials to manufacture contrast.

### Design principles

1. **Evidence before decoration.** Make selection, source, coverage, and uncertainty more prominent than ornament.
2. **Editorial hierarchy, operational clarity.** Use expressive type for the hero and section openings; use concise, consistent interface typography for controls, table rows, and state labels.
3. **Semantic structure first.** A table/list is a real navigation structure, not a picture of one. A trace is an ordered sequence with readable labels, not a decorative timeline.
4. **One selected record.** The route-state selected in the index, inspector, trace, and evidence remains the same stable record; the MVP has no deep links.
5. **No KPI theatre.** Counts can describe actual records with explicit scope; they must not imply risk, compliance, or likelihood of winning.
6. **Local-first should feel local, not mysterious.** Show the chosen project/target and run context. Never imply encryption, isolation, or zero network use without proof.
7. **Examples stay examples.** Clearly mark fixture/sample data and keep it visually distinct from genuine observations.
8. **Reduce friction, not disclosure.** Important target, permission, recovery, data-transfer, and destructive-action decisions cannot be hidden in a tooltip or defaulted without review.
9. **Patch safety is visible.** Show the evidence/task that led to a code change, the actual diff, tests, and Sonar gate. Do not mark a candidate verified or promote it before required checks pass.
10. **Do not conflate gates.** SonarQube's code-quality gate is not an accessibility score or WCAG result; route-state observations require their own evidence and human-review status.

## 6. Information architecture and surface map

The surface map below is the delegated planning choice. Cue is one local-first Tauri desktop app; a separate hosted marketing site is out of the MVP. The app's Welcome/Overview can carry the approved editorial hero and link to the public Quickstart only when that file exists. Surface names are navigation labels, not finalized URL paths.

| Surface | User goal | Key content | Desktop behavior | Narrow-screen behavior | Status |
|---|---|---|---|---|---|
| Welcome / Overview | Understand Cue and enter a real Quickstart. | Centered hero, exact scope, truthful empty/real Patrol UI below headline, limitations. | One conditional “Read the Quickstart” link to the verified public file. | Read/review only; no fake app action. | Selected planning default; not implemented. |
| Setup / Manifest | Choose project, target, route-state manifest, and allowed origins/actions. | Local project, exact origin allowlist, manifest revision, data/permission disclosure. | Edit the local JSON manifest; validate and review a preflight summary before a run. | Read-only configuration review. | Selected contract; not implemented. |
| Night Shift | Start and inspect an Omega-run patrol/repair workflow. | Project/run, current task, actual progress, handoffs, safe stop, distinct gate state. | Desktop control surface; no percent progress unless derived from real work. | Read-only run review; no start/stop/resume controls. | Selected workflow; not implemented. |
| Route-state index | Find and select a route/state. | Stable ID, user label, visit state, human disposition, evidence availability. | Semantic HTML table; manifest order; native keyboard navigation. | Full-width readable review list with detail return path. | Selected field set; not implemented. |
| Inspector + Route Trace | Understand one observation and how it was reached. | Source, method, evidence, uncertainty, agent/tool events, checkpoint/error. | Same stable selection ID across list, inspector, trace. | Stacked, sequential reading layout. | Selected review contract; not implemented. |
| Patch Review | Inspect Tirion-authored candidate code change. | Diff/worktree, source task, changed files, tests, Sonar result, promotion state. | Dedicated evidence-led review; no merge control before gate pass. | Read-only diff/status review. | Selected workflow surface; not implemented. |
| Evidence Folio / Morning Report | Get a trustworthy handover. | Actual coverage, tasks, changes, tests, Sonar gate, failures, gaps, evidence links. | Editorial index + concise colophon/report; explicit local export and scoped deletion. The overview's Evidence/Audit story includes its transparent foreground PNG beside the section copy. | Read-only reading layout; no export/delete controls. | Selected fields/policy; not implemented. |
| Recovery Review | Resume an interrupted run safely. | Checkpoint identity, last durable step, completed/pending task IDs, reason. | Validate then offer explicit resume/new-run/inspect/leave-unchanged actions. | Read-only recovery information. | Selected recovery contract; not implemented. |

### Navigation principles

- Use a compact desktop side rail for Overview, Setup, Night Shift, and Evidence Folio; Route Trace, Patch Review, and Recovery Review are contextual review surfaces within the selected run. Keep navigation labels literal.
- Keep the current project/target alias, run ID, manifest revision, and lifecycle state visible whenever a run is reviewed. Never display a full target URL in the global header.
- Make the current location and selected route-state obvious without relying on color alone.
- Do not show a control that cannot work yet. No “coming soon” control should masquerade as an active button.
- Avoid deep navigation that makes trace → finding → route-state → run provenance hard to unwind. Provide a clear back/return path and preserve selection.
- **No URL/deep-link routing in the MVP.** Internal navigation preserves selection in app state. The only planned external link is the conditional Quickstart; secrets and target content never appear in a URL.

## 7. Layout and composition contract

Sizes and pane arrangements below are **selected planning defaults under the user's delegation**. They are not implementation-verified; test them with real content, Windows scaling, and zoom before treating them as final.

### 7.1 Welcome / Overview hero

1. Center the headline and short explanatory copy within a constrained editorial measure.
2. Use a single clear CTA—**“Read the Quickstart”**—only when it links to the actual public Quickstart in the actual public repository.
3. Place the genuine Patrol UI directly below the headline/CTA. On a first launch with no project/run, show a truthful empty-state workspace—not a fabricated screenshot, static mock presented as proof, or image-search asset. The hero background is decorative section art; it must not stand in for the Patrol UI.
4. Follow the hero with distinct Route/Patrol, Patch Review, and Evidence/Audit explanations. Use the user-designated section backgrounds from §11; avoid a repeated three-card marketing grid.
5. In the Evidence/Audit story, place `assets/cue-evidence-audit-foreground.png` beside the introductory copy on wide screens and after the copy on narrow screens, following §7.4. Keep it separate from the section background.
6. State limits and the local-data boundary plainly. Avoid unsupported security, conformance, coverage, or performance claims.

**CTA condition:** Until a real public Quickstart exists and its destination is verified, omit the link/button. Do not use `#`, a placeholder, local path, invented domain, or dead route. This is a native app Welcome view, not a separate hosted marketing site in the MVP.

### 7.2 Desktop Night Shift workspace

**Selected layout direction:** a compact left navigation rail, stable project/run header, and coordinated panels for route-state index, inspector, and ordered Route Trace. Patch Review, Evidence Folio, and Recovery Review are deliberate contextual review surfaces, not additional always-open panes. Keep selection stable while an item is reviewed; do not compress every panel below useful reading width.

**Selected planning proportions:** index 16–18rem; inspector flexible at roughly 40–50% of available content width; trace 22–26rem on wide windows. At smaller desktop widths, switch to a two-pane/select-to-detail layout rather than squeeze all three panes. These are implementation starting values, not proof of usability or contrast.

- Use a calm, readable background with clearly bounded work surfaces; favor rules, spacing, and typography over heavy shadow or nested card stacks.
- Keep the project/target name, selected run, current overall run state, and any privacy/recovery warning in a predictable header region.
- Keep primary content aligned to a shared baseline/grid. Avoid clipping long route names, event labels, or IDs; permit wrapping or accessible detail.
- Make dense metadata visually secondary but still readable and selectable. Do not shrink type until it is unusable to preserve a rigid three-column layout.
- Provide explicit empty, loading, and error content in each pane; do not leave a blank panel that implies missing data is a pass.

### 7.3 Evidence Folio composition

- Treat an evidence set as a provenance-led index, not a photo gallery or scorecard.
- Each artifact entry identifies what it is, its source, the route-state/run it belongs to, and when/how it was captured when those facts exist.
- Use a colophon or “Run context” section to state manifest revision/hash, target/environment, app/tool versions, time range, selected scope, omissions, and review status, as available.
- If an artifact is missing, failed, redacted, or excluded, label that condition plainly. Never show a blank image placeholder as if it were evidence.
- **Selected evidence handling:** open artifacts in a read-only in-app viewer from Cue's managed per-run folder; do not launch arbitrary paths or external viewers from the UI.
- Keep run records until the user explicitly deletes a selected run. Before deletion, list the run's log, evidence references/artifacts, report, and checkpoint; require confirmation. Deleting a run does **not** delete its patch worktree/branch, which has a separate cleanup confirmation.
- Export is an explicit **local** action available on desktop only. Show the exact selected report/artifact file list and a redaction preview, then write to a user-chosen folder. No upload, clipboard export, or network transfer is implied.

### 7.4 Evidence/Audit foreground image

Use transparent `assets/cue-evidence-audit-foreground.png` as a foreground cutout in the Evidence/Audit story. It is distinct from the section background `assets/cue-evidence-audit-bg.jpg` and reveals that background around the folder silhouette.

- **Placement:** after the Evidence/Audit heading and short introductory copy. On wide desktop, use a calm two-column composition with copy on the left and the image on the right, roughly 35–40% of the content width and capped near 28rem. On narrow screens, stack the image after the copy.
- **Treatment:** preserve the square transparent canvas and the two-folder silhouette; do not stretch, crop, add a background, or overlay text. A restrained border is unnecessary for the transparent cutout; avoid a heavy shadow, card grid, carousel, hover effect, or clickable treatment.
- **Accessible description:** “Two overlapping manila folders, with the rear folder tab visible behind the front folder.” Keep the section heading and surrounding copy as live text.

### 7.5 Route-state index and inspector relationship

- **Use a semantic HTML table** because users compare route label, visit state, human disposition, and evidence availability across rows. Columns: Route/state; visit state; human disposition; evidence. Stable ID is available in row details, not forced into the main reading width.
- Keep row selection native and keyboard-accessible: the route/state label is a button that selects the record; do not make a `tr` an improvised interactive grid. Use ordinary Tab order, not custom arrow-key navigation.
- Keep rows in manifest order. Filtering, sorting, bulk selection, and bulk review are **out of the MVP** so no record can be hidden by default.
- Keep one stable selected route-state ID as the state owner. The row, inspector heading, and trace references all use it; no URL/deep-link is created.
- Distinguish **visit state** from **human disposition**. A route can be visited but not reviewed; a blocked route has no implied accessibility outcome.
- Show counts only when computed from real records and label their scope. “4 of 12 route states have observations” is acceptable only when derived from the current manifest/run and blocked/skipped items remain visible in the explained denominator. Never convert the count to a compliance score or badge.
- Show the user-provided route label by default. A full path/URL can be revealed locally on an explicit per-record action; query strings/fragments are omitted from display, logs, and reports.

## 8. Detailed screen and component contracts

### 8.1 Overview / landing

**Purpose:** communicate what Cue is for, its local-first direction, and how the proposed experience relates to route states and reviewable evidence.

**Required hierarchy:** compact header lockup (black symbol plus separate “Cue” wordmark) → headline → short explanation → conditional Quickstart CTA → authentic Patrol UI below → distinct evidence/provenance section → limits/requirements.

**Selected initial copy defaults (delegated; included in the G9-approved planning baseline):**

- Headline: “Follow the route states, not just the first page.”
- Supporting copy: “Cue patrols an approved set of route states, traces what happened, and prepares evidence-linked repair candidates for human review.”
- CTA: **“Read the Quickstart”** (exact label approved; render only with a verified real public Quickstart destination).
- When no run is selected, show “No patrol run is selected. Load a manifest in Setup to begin.” rather than implying results exist. Do not use fixture data as proof.

**Acceptance:** a reader can tell what the product aims to inspect, that automated observations require review, and where the CTA goes before activating it. Use only the existing symbol and the specified adjacent wordmark; do not invent a different logo, metrics, testimonial, or proof claim.

### 8.2 Patrol workspace header

**Selected header context:**

- Project alias and target alias only; never show a full target URL in the global header.
- Current run ID and manifest revision, or a clear “No run selected” state.
- Run lifecycle state as text plus a non-color cue; show the last durable checkpoint when relevant.
- A local-storage indicator only if it describes the actual per-user data directory. “Local-first” must not imply encryption or no external communication.
- A truthful warning when the target, worker, provider, or evidence store is unavailable; show connection state only when derived from a real check.

### 8.3 Route-state index

**Selected row fields:**

1. Route/state label and stable short ID (full stable ID available in the inspector).
2. Visit state: `Pending`, `In progress`, `Observed`, `Blocked`, `Error`, `Unavailable`, or `Skipped`.
3. Separate human disposition: `Not reviewed`, `Confirmed issue`, `No issue confirmed`, `Needs follow-up`, or `Cannot determine`.
4. Evidence availability: `Not captured`, `Available`, `Missing`, `Redacted`, or `Capture failed`.
5. Full route path is not in the default row; a user may reveal it locally from the inspector. Query strings and fragments are never displayed in the default UI or written to logs/reports.

**Interaction:**

- Use ordinary Tab navigation and a named selection button in the route/state cell; do not implement custom arrow-key table behavior.
- Selecting a record updates the inspector and trace focus without changing the underlying observation.
- Keep manifest order, with no filter, sort, bulk selection, or bulk review in the MVP. No record can be hidden by a default filter.
- A user returning from an inspector retains the selected row and scroll position.

### 8.4 Route-state inspector

**Recommended section order:**

1. Route name/state and stable ID.
2. Run and target context; manifest version/hash.
3. Visit status and separate human-review status.
4. “Observation” or “What was recorded” with source/actor (automation, agent, or human), timestamp, and exact method where available.
5. Evidence references with truthful type, capture conditions, and availability.
6. Uncertainty, blocked steps, missing evidence, and limitations.
7. Human review/annotation actions follow the selected review-state contract in this specification; implementation still requires separate authorization, and G9 approval alone does not authorize it.

**Labels:** until a human-confirmed assessment exists, call tool output an **observation** or **candidate finding**, not a confirmed violation. Never label a route “accessible” or “WCAG passed” based on automated checks alone. Do not invent severity, confidence, or a percentage. Keep raw observation, deterministic rule metadata, and human disposition as distinct fields.

**Review actions:** the selected dispositions are `Confirmed issue`, `No issue confirmed`, `Needs follow-up`, and `Cannot determine`, plus the initial `Not reviewed` state. A change records reviewer, time, and optional note; it never overwrites raw evidence. Narrow screens are read-only; review-state changes require the desktop workspace.

### 8.5 Route Trace

- Render a chronological, ordered sequence with sequence/time, actor/source, action or observation, route-state link, outcome, and checkpoint/error marker where present.
- Every event must have a concise plain-language summary. Tool-specific raw detail may be available as a disclosure only after its privacy and readability are reviewed.
- Keyboard and screen-reader users must be able to move through events and activate a route-state reference. Do not make event meaning depend on a visual connector line or color.
- Identify gaps, clock uncertainty, missing event data, redaction, and truncation. If the log is incomplete, say so.
- Show structured, redacted event summaries only. Do not expose prompts, credentials, raw DOM/page text, query strings, or full target URLs in the trace; any separately stored local evidence is opened from its managed artifact with an explicit user action.
- Filters, live event streaming, auto-scroll, and “follow latest” are out of the MVP. Keep a stable snapshot and preserve keyboard focus/selection.

### 8.6 Evidence Folio

The Folio should answer “what is this evidence, what does it support, and what does it not support?”

**Selected planning index fields:** artifact name/type, linked run and route-state/task IDs, capture timestamp, source/actor, environment/version, status (available/missing/redacted/failed), and a concise limitation note. Only show real values.

**Selected planning report/colophon fields:** target alias (no full URL) and environment; manifest revision/hash; OS/app/tool/browser/WebView2 versions where relevant; run start/end; scope attempted/completed/blocked/skipped; agent handoffs; patch attempts/diff references; tests and SonarQube gate; human dispositions; known omissions; redaction/retention context; next actions. These fields align with the selected schema in `APP_BLUEPRINT.md`; implementation must preserve their provenance.

Do not summarize evidence with a single compliance score, badge, green check, or “all clear.” A neutral run status is not a product-quality verdict; Sonar's code-quality result is shown separately from accessibility observations.

### 8.7 Setup / manifest review

Setup/Manifest is the selected planning flow. Before a run, it must let the user understand:

- Which local project/workspace and target alias/exact origin is selected; show a clear loopback-only default for the first Cue dogfood run.
- Which exact origins are in scope and which are excluded; wildcards and implicit redirects to another origin are not allowed.
- Which ordered route-state entries and constrained setup actions will execute.
- That actions are navigation/read-only UI interactions only; no authentication, form submission, upload, delete, purchase, or other target mutation.
- That screenshots are disabled by default; if enabled for the manifest, captures stay local unless separately approved for transfer.
- Where the per-user local logs/checkpoints/evidence are stored, the retention/deletion policy, and what a local export includes.
- Which tool/provider endpoints may be contacted, and which fields/files could leave the machine, if that exact transfer has separate approval.
- Any invalid/stale route, missing permission, unresolved target, or unapproved external dependency.

Do not default to discovering or navigating unlisted origins. A final “start” action must follow a readable preflight summary and explicit user confirmation; it cannot begin while validation errors remain.

### 8.8 Patch Review

Patch Review is a new surface in the delegated workflow because the Night Shift scorecard rewards a visible Tirion/Sonar handoff.

- Show the source route-state observation and/or Sonar issue, stable work-item ID, Omega handoff, Tirion worker identity, and attempt number.
- Show the actual diff and changed-file list from the isolated worktree. Do not summarize changes without a link to the real diff.
- Separate test status, Sonar quality-gate status, and human review status. A green quality gate is not an accessibility-conformance claim.
- Until tests and the unchanged Sonar gate pass, label the patch **Unverified** and disable any promotion control. On failure, show the exact failed check and preserve the attempt.
- After pass, label it **Verified candidate**, not “merged” or “shipped.” User approval is required before promotion to protected main or a remote.
- At narrow widths, Patch Review is read-only. Do not expose edit, merge, push, or destructive controls.

### 8.9 Recovery review

When a run is interrupted, do not auto-resume invisibly. Show:

- The run and checkpoint identity, timestamp, manifest revision/hash, target, and environment.
- Last durable event and the actual completed, pending, blocked, and uncertain route-state identities.
- Whether the checkpoint validates against the current manifest and why.
- Available actions: inspect evidence, resume, start a new run, or leave unchanged—but only if each action is implemented and its semantics are approved.

A mismatched or corrupt checkpoint must block resume with a plain reason. Do not discard it or create a “clean” run without user intent. The selected flow is: stop safely → preserve checkpoint → on restart show Recovery Review → user explicitly chooses Resume after identity validation. Storage atomicity and failure cases require implementation tests.

## 9. Interaction state contracts

### 9.1 Distinct status dimensions

Do not overload one colored chip to represent execution, accessibility result, review, and evidence availability at once. These are separate dimensions.

**Selected lifecycle labels** (the data contract is also recorded in `APP_BLUEPRINT.md`):

| Dimension / label | UI meaning | Must not imply |
|---|---|---|
| Run — `Draft` | Configuration exists; preflight has not passed. | Ready or validated. |
| Run — `Ready` | Preflight passed for the displayed configuration. | The target will remain reachable or a run has passed. |
| Run — `Running` | Work is actively being attempted. | Coverage or progress beyond recorded events. |
| Run — `Stopping` | A user safe-stop is being completed. | Complete or safely stopped yet. |
| Run — `Interrupted` | The process stopped unexpectedly; Recovery Review is required. | Automatic recovery or a negative accessibility verdict. |
| Run — `Complete` | Every scheduled manifest record reached an observation with no operational gaps. | Accessible, compliant, or free of findings. |
| Run — `Complete with gaps` | Blocked/error/unavailable/skipped scope remains, with reasons recorded. | A passing result or hidden omissions. |
| Run — `Failed` | An unrecoverable execution error stopped the run. | A negative accessibility verdict. |
| Run — `Canceled` | A user-requested safe stop preserved incomplete scope. | All work completed. |
| Route visit | `Pending`, `In progress`, `Observed`, `Blocked`, `Error`, `Unavailable`, `Skipped`. | `Observed` is not “passed”; blocked/skipped stays in coverage. |
| Human disposition | `Not reviewed`, `Confirmed issue`, `No issue confirmed`, `Needs follow-up`, `Cannot determine`. | It never overwrites the raw observation and is not a WCAG verdict. |
| Evidence | `Not captured`, `Available`, `Missing`, `Redacted`, `Capture failed`. | Artifact presence proves quality or conformance. |
| Patch candidate | `Queued` → `Assigned to Tirion` → `Changes returned` → `Tests running` → `Sonar running` → `Unverified` / `Failed` / `Verified candidate` / `Rejected` → `User-approved promotion`. | A green Sonar gate proves accessibility or promotion occurred. |

No Pause state/control exists in the MVP. Recovery after `Interrupted` always waits for an explicit user decision. The values describe workflow evidence, not accessibility quality; exact state-transition tests are implementation work.

### 9.2 Run controls

- Do not show a Start control until preflight validates the selected target and manifest and the user has reviewed scope and permissions.
- No automatic run on first launch, project open, resume of app, or page load.
- **No Pause control in the MVP.** An explicit Stop requests a safe boundary, preserves a checkpoint, and records incomplete work; after restart, the user chooses Resume in Recovery Review.
- Stop/cancel must distinguish “request stop” from “stopped.” If confirmation is needed because a current action may be non-interruptible, explain that before confirming.
- While an operation is pending, disable only controls that truly cannot be used; do not make the whole app appear frozen. Keep an accessible progress/status message and a way to inspect prior records.
- Do not invent percent progress when the total work or completion estimate is unknown. Prefer exact counts based on real manifest records and show the basis.
- Any cost-incurring or externally connected operation needs a separate, accurate user confirmation; this UX spec does not authorize it.

**Repair-loop controls:** show attempt count and budget before a repair begins; planning default is one initial Tirion attempt plus at most one retry. Failed attempts remain visible. A candidate cannot be promoted unless route/project tests and the unchanged Sonar gate pass. Any merge/push action remains disabled until the user authorizes it.

### 9.3 Selection and return

- Selection is based on a stable record ID, not an array index or sort position.
- The selected record is highlighted with non-color styling and a programmatically exposed selected state.
- The inspector title and trace references resolve to the same ID. Selection persists across contextual surfaces during the active app session.
- There are no filters/sorts in the MVP. Returning from detail restores the manifest-order list and prior scroll/selection.
- If a run or record is removed/unavailable, clear stale detail content and provide a safe return to the run list.
- No deep links or record IDs in URLs. Internal navigation uses app state only.

### 9.4 Loading, empty, blocked, and error states

Every screen and panel needs a contentful state for:

- Initial local read/loading.
- No project or no run selected.
- Empty manifest / no route states configured.
- No evidence captured, evidence missing, or evidence redacted.
- Running with real activity, running without a heartbeat, or waiting on a dependency.
- Target unreachable, disallowed origin, agent missing/unavailable, or service error.
- Invalid or changed manifest; stale, corrupt, or mismatched checkpoint.
- Storage permission denied or full disk.
- Canceled, interrupted, failed, complete, and complete with gaps.

Each error should state what was attempted, what was preserved, what did not happen, and the next safe action. Do not tell the user to “retry” if retry may repeat target actions or incur cost without explaining that consequence.

## 10. Content, labels, and tone

### Content rules

- Prefer literal labels (“Route states,” “Observation,” “Last recorded event”) over metaphors inside operational controls.
- Keep the editorial voice in headings and introductory copy; keep errors and confirmations specific.
- Explain specialist terms briefly: route state, checkpoint, manifest, provenance, and human review.
- State the denominator and scope for any real count. Do not use a percentage, ranking, badge, or score.
- Distinguish “not tested,” “not observed,” “blocked,” “not reviewed,” “not applicable,” and “no issue observed.” These are not synonyms.
- Say what a result means and what it cannot establish. Use “No observation recorded” rather than “Passed” when no observation exists.
- Never put secrets, raw prompt text, or private target content in notifications, error titles, or copied URLs.

### Selected initial microcopy (delegated defaults; G9-approved and implemented)

| Situation | Selected default text | Notes |
|---|---|---|
| No run selected | “Select a run to review its route states and evidence.” | Does not imply that data exists. |
| Empty manifest | “No route states are defined for this project yet.” | Setup guidance only after that workflow is approved. |
| Blocked target | “This target is outside the approved scope. No navigation was started.” | Use only when the boundary was actually enforced. |
| Missing evidence | “No evidence artifact was recorded for this route state.” | Not a pass/fail statement. |
| Tool unavailable | “The selected patrol tool is unavailable. The run has not started.” | Only if verified that no work began. |
| Interrupted run | “This run stopped before its manifest was fully traversed.” | Show completed and remaining records if known. |
| Changed manifest | “This checkpoint was created for a different manifest revision. Resume is blocked.” | Do not discard checkpoint automatically. |
| Storage error | “Cue could not save the latest record. Existing evidence has not been confirmed safe to change.” | Wording must reflect tested behavior; never promise preservation without evidence. |
| Public Quickstart absent | No CTA; optional neutral status only if reviewed. | Never show a dead or placeholder link. |

## 11. Visual system proposal

The type-family direction and light-first paper/ink composition are user-approved. At the user's request, the concrete planning defaults below are assistant-selected and included in the G9-approved baseline; contrast/platform testing is still required before they can be treated as production tokens.

### 11.1 Design dials

Scale: **1 = low, 5 = high**. These values describe intent, not test results.

| Dial | Selected value | Meaning for Cue |
|---|---:|---|
| `DESIGN_VARIANCE` | **4/5** | Distinctive editorial Evidence Folio and Route Trace; operational controls remain familiar and predictable. |
| `MOTION_INTENSITY` | **1/5** | Minimal functional transitions only; no looping, parallax, or motion-driven status. |
| `VISUAL_DENSITY` | **3/5** | Moderate desktop information density: route index and trace are scannable, with enough whitespace for evidence and report reading. |

### 11.2 Typography

| Role | Selected family/fallback | Starting size/line-height | Use |
|---|---|---|---|
| Display / hero | Newsreader with Georgia/serif fallback | 3.25–4.5rem / 1.03–1.10, fluid only if readable | Editorial hero and rare section opener. |
| Page title | Newsreader | 2–2.75rem / 1.1 | Workspace/surface title. |
| Section heading | Newsreader or Inter, selected consistently per hierarchy | 1.5–1.9rem / 1.2 | Major content groups. |
| Body/interface | Inter with system sans-serif fallback | 1rem / 1.45–1.6 | Body, controls, table/list content. |
| Supporting text | Inter | 0.875–0.9375rem / 1.45 | Metadata labels; do not use for essential long text. |
| Technical metadata | IBM Plex Mono with system monospace fallback | 0.8125–0.875rem / 1.45 | Stable IDs, timestamps, hashes, trace metadata. |

**Selected delivery default:** bundle verified local font files with their OFL-1.1 license notices; do not make the app depend on a third-party request at runtime. If the exact source/package license cannot be verified at implementation time, use the listed system fallbacks instead. Recheck the actual asset license and attribution before distribution.

### 11.3 Selected palette defaults

| Token role | Selected default (contrast unverified) | Use / constraint |
|---|---|---|
| Paper | `#F6F2E9` | Main light-first canvas. |
| Surface | `#FFFEFA` | Reading/work surface; use sparingly. |
| Ink | `#242521` | Primary text and strongest rules. |
| Muted ink | `#595B54` | Secondary text only if contrast passes. |
| Rule | `#D9D4C8` | Separation; never the only focus/selection cue. |
| Strong rule | `#AAA59A` | Table/field boundaries where needed. |
| Accent | `#A33F2B` | Primary action and small editorial emphasis, not an error-only code. |
| Accent hover | `#873321` | Selected hover state; still requires contrast/focus testing. |
| Information | `#315D6C` | Informational markers; pair with text/icon. |
| Warning | `#815516` | Warning text/icon; test contrast on every surface. |
| Error | `#A0352E` | Error text/icon; not used to imply an accessibility finding. |
| Confirmed/recorded | `#315F49` | Neutral “recorded/reviewed” only where its semantics are precise; never a compliance pass. |

These hex values are selected planning defaults under the user's delegation, but are not yet verified as an accessible palette or approved for implementation. Test every text/control/focus combination against WCAG 2.2 contrast requirements appropriate to its size, include non-color markers, and revise any failing pair. No state is communicated by color alone.

### 11.4 Spacing, geometry, and surfaces

**Selected spacing rhythm:** 4, 8, 12, 16, 24, 32, 48, 64, 96 px. Prefer the rhythm to arbitrary one-off gaps.

**Selected content measures:** editorial copy 48–58rem; operational workspace fills available desktop width with an explicit minimum reading width; hero title measure is set by actual type and wrapped content rather than a fixed character count.

**Surface treatment:** modest 4–8px corners, thin paper-toned rules, minimal/no elevation, no glassmorphism, no neon, no unnecessary gradients, and no repeated card grid. Use stronger boundaries only for a meaningful modal, selected item, or required focus state.

**Focus/selection:** clear high-contrast 2–3px focus ring with offset; selected row uses a non-color border/shape plus accessible selected state; hover must not substitute for focus.

**Icons:** inline SVG only for simple, consistent icons. Decorative SVGs hidden from assistive tech; icon-only buttons need an accessible name and a visible tooltip is not their only label. Avoid downloaded icon fonts and unreviewed external asset requests.

### Cue image asset map

Use the six selected PNG/JPG assets at their exact paths below: three section-background JPGs, one transparent Evidence/Audit foreground PNG, one transparent logo PNG, and one favicon PNG with a built-in warm-paper tile. The canonical source directory is [Cue GitHub `assets/`](https://github.com/dr4ken-soul/Cue/tree/main/assets). The paths in the table are repo-relative implementation paths; use those local paths in the app rather than hotlinking GitHub blob pages.

| Placement | Repo-relative path | GitHub source | Use |
|---|---|---|---|
| Primary header symbol | `assets/cue-logo.png` | [cue-logo.png](https://github.com/dr4ken-soul/Cue/blob/main/assets/cue-logo.png) | Transparent black symbol only (1536 × 1024 PNG). The asset contains no wordmark; pairing it with separate live “Cue” text is a delegated primary-header treatment only (see §5). |
| Browser favicon; conditional native icon export source | `assets/cue-favicon.png` | [cue-favicon.png](https://github.com/dr4ken-soul/Cue/blob/main/assets/cue-favicon.png) | Square 1254 × 1254 RGB PNG; symbol-only on an opaque warm-paper tile (base color approximately `#FBF4E5`). Use the supplied file unchanged as the browser favicon. Only if Tauri/Windows requires packaged icon sizes/formats, use this as source artwork for those exports; this is a delegated technical choice, not a separate user-confirmed brand decision. No wordmark or redraw. |
| Welcome / Hero | `assets/cue-hero-bg.jpg` | [cue-hero-bg.jpg](https://github.com/dr4ken-soul/Cue/blob/main/assets/cue-hero-bg.jpg) | Section background behind the hero headline. |
| Route / Patrol story | `assets/cue-route-patrol-story.jpg` | [cue-route-patrol-story.jpg](https://github.com/dr4ken-soul/Cue/blob/main/assets/cue-route-patrol-story.jpg) | Section background for the Route/Patrol story. |
| Evidence / Audit story | `assets/cue-evidence-audit-bg.jpg` | [cue-evidence-audit-bg.jpg](https://github.com/dr4ken-soul/Cue/blob/main/assets/cue-evidence-audit-bg.jpg) | Section background for the Evidence/Audit story. |
| Evidence / Audit foreground | `assets/cue-evidence-audit-foreground.png` | [cue-evidence-audit-foreground.png](https://github.com/dr4ken-soul/Cue/blob/main/assets/cue-evidence-audit-foreground.png) | Transparent 2048 × 2048 cutout of two overlapping manila folders. Place beside the copy on wide screens and below it on narrow screens; never use it as the section background. |

The three section backgrounds are JPGs; the Evidence/Audit foreground and both brand assets are PNGs. Keep headings, body copy, and controls as live text; maintain readable contrast over each background and use a solid-color fallback. On narrow screens, stack the transparent foreground cutout below the introductory copy while preserving its square canvas. Review responsive placement, text legibility, and image loading in the implemented layout.

**Design research rationale:** a directional 2026 survey of SaaS homepages documents recurring patterns of product-specific visuals and clear editorial hierarchy. It is used only as a visual analogy for Cue's in-app Welcome/Overview and does not imply a hosted marketing site. Cue uses one purposeful foreground image rather than a gallery or generic card wall. Nielsen Norman Group recommends imagery that adds relevant context and fits its visual surroundings; W3C and NN/g distinguish informative from decorative images and advise context-appropriate alternatives. References: [2026 SaaS homepage survey](https://studiohuncho.com/blog/best-saas-websites), [NN/g, Using Imagery in Visual Design](https://www.nngroup.com/articles/imagery-in-visual-design/), [W3C WAI, Images Tutorial](https://www.w3.org/WAI/tutorials/images/), and [NN/g, Alt Text: What to Write](https://www.nngroup.com/articles/write-alt-text/).

### 11.5 Motion

Selected motion is restrained and functional only: small opacity/position change for selection or panel transitions, capped at approximately 150ms, with no essential information conveyed through movement.

- Respect the OS/browser reduced-motion preference; remove nonessential motion and smooth scrolling.
- Do not use looping animation for idle progress or imply activity without a real heartbeat.
- Avoid animated counters, celebratory confetti, parallax, or motion that competes with trace reading.
- Focus and live announcements must remain understandable when transitions are disabled.

## 12. Responsive and platform behavior

### Desktop-first contract

The main authoring and run-control workspace is a **Tauri 2 desktop app**. Selected minimum window size is **800 × 600 logical CSS px**; below 900px wide it enters review-only mode. These are delegated planning defaults, not verified usability results.

**Selected breakpoints:** wide three-pane layout at **1280 CSS px and above**; two-pane/select-to-detail from **900–1279 CSS px**; narrow review-only below **900 CSS px**. Test with real content at Windows display scaling and zoom, not just browser CSS pixels.

### Narrow-screen review-only behavior

User-approved direction: narrow screens are for review only, not authoring or controlling a patrol.

**Selected narrow-screen behavior:**

- Allow reading the run context, route-state records, inspector, trace, Patch Review, and Morning Report; preserve the selected record and a clear return-to-list path.
- Do not show manifest creation/editing, target configuration, start/stop/resume, review-state mutations, destructive delete, merge/push, or external/local export controls.
- Narrow screens are read-only; human-review annotations and patch promotion require the desktop workspace.
- Stack panes in a clear reading order; do not require horizontal scrolling to discover essential route-state status or evidence provenance.
- Provide a visible “Review-only layout” indication if the hidden controls could otherwise confuse users; do not imply an error or unsupported screen.
- Maintain semantic headings and back/return behavior; a collapsed pane must remain operable by keyboard and screen reader.

### Windows and WebView behavior

- Primary intended test target: Windows 11 x64 24H2+.
- Windows 10 x64 22H2 is compatibility-only and does not carry a security-support promise.
- Verify Windows OS scaling, high-contrast/system colors where supported, window resize, WebView focus, native keyboard behavior, screen-reader naming, and file-dialog focus on the declared Win11 build.
- Do not claim native behavior based only on a browser preview or automated DOM test. The design target is Win11 x64 24H2+ with WebView2; no Windows session has been accessed and this target is not test-verified.

## 13. Accessibility requirements

Target WCAG 2.2 AA-oriented design and testing where applicable, but do not claim Cue conforms solely from automated checks. The exact conformance scope and manual test plan require review.

### Structure and semantics

- One clear page title and logical heading hierarchy; semantic landmarks (`header`, `nav`, `main`, complementary content as appropriate).
- Use native buttons/links/forms where possible. Every input has a persistent label and actionable validation message.
- Use an actual table with caption, header cells, and row/column relationships when comparison is necessary; use a semantic list when the content is sequential or simple.
- Expose selection, expanded/collapsed state, disabled/unavailable state, current tab/step, and status to assistive technology.
- Provide a visible, non-color focus indicator. Preserve focus on local state updates; move focus only when required by a deliberate navigation or modal.
- Do not use positive-only color, low-contrast hairlines, tiny all-caps metadata, or typography alone to encode status.

### Keyboard and focus

- All navigation, route selection, trace expansion, evidence access, and recovery decisions are operable with keyboard.
- Tab order follows visual/logical order; no keyboard trap outside a correctly managed modal.
- Arrow-key patterns may be used only where they match a semantic widget pattern; otherwise native Tab behavior is preferred.
- A dialog has a programmatic title, initial focus, contained focus while open, Escape behavior if safe, and focus restoration to its invoker.
- When a run starts/stops or a panel updates, do not steal focus. Use a concise status announcement for important asynchronous changes.

### Screen reader and status announcements

- Route-state rows expose a unique accessible name that includes human-readable route/state labels and relevant status without dumping every field.
- Inspector heading identifies the selected route/state. Trace entries announce sequence, actor/source, and event summary in reading order.
- Progress announcements are meaningful and rate-limited; do not announce every low-level event or repeatedly interrupt the user.
- Errors identify the field/panel, what happened, and the safe next step. Validation is programmatically associated with inputs.
- The distinction between run state, review state, evidence presence, and finding/observation is conveyed in text and semantics.

### Visual, zoom, and motion

- Verify contrast for text, controls, focus rings, status indicators, and boundaries; test at real OS theme/contrast settings.
- Support browser/window zoom and text enlargement without clipping the selected route-state context or hiding essential actions.
- Avoid horizontal scrolling for primary reading at narrow widths; allow users to inspect long IDs/URLs without destroying layout.
- Respect reduced motion and do not rely on animation for state change.
- Test high zoom/reflow and Windows high-contrast behavior in the actual selected UI shell.

### Manual evaluation

Manual keyboard, screen-reader, zoom/reflow, color/contrast, and native WebView review are required. Axe/automated checks can help locate issues but cannot establish full WCAG conformance. Record OS/browser/screen reader, version, tested flows, issues, and gaps in the evidence plan.

## 14. Privacy and external links in the UI

- The interface must not send prompts, target-page/DOM content, route manifests, screenshots, traces, logs, findings, or reports to an external service without disclosure and separate approval.
- Do not make an “online” or “connected” indicator decorative; derive it from a real connection state and disclose what is connected.
- If future UI exposes a service call, show the actual service/project, data categories, and confirmation at the point of transfer; a generic consent checkbox is insufficient.
- Do not expose full URLs, query strings, source snippets, raw prompt text, or user names in window titles, notifications, error telemetry, screenshots, or public demo material without review.
- The conditional public Quickstart opens in the operating system's default browser only after an explicit click; display the verified destination hostname before activation. Do not navigate to remote pages inside the app WebView.
- No third-party font, image, analytics, or icon fetch is required at runtime. The selected type direction is Newsreader/Inter/IBM Plex Mono; bundle local font files with verified OFL notices when authorized, otherwise use system fallbacks. No network font fallback.

## 15. Frontend acceptance criteria

A future frontend can be evaluated against these criteria only after the spec is approved and a specific implementation patch is authorized.

### Comprehension and honesty

- [ ] A first-time reviewer can identify the current project/target, run, selected route-state, observation source, and review status.
- [ ] The UI distinguishes not tested, not observed, blocked, unavailable, not reviewed, and no issue observed.
- [ ] “Complete” does not imply accessibility, conformance, full coverage, or absence of gaps.
- [ ] No score, badge, invented statistic, or unsupported claim appears.
- [ ] Sample/fixture records are unmistakably labeled and never presented as actual Cue evidence.
- [ ] SonarQube's code-quality result is distinct from route-state accessibility observations and human review.
- [ ] A code candidate is shown as verified only after its real tests and unchanged Sonar gate pass.
- [ ] The Quickstart CTA appears only when the verified public Quickstart is available and navigates to that real destination.

### Interaction and consistency

- [ ] Selecting one route-state updates the index, inspector, and trace using one stable ID; no URL/deep-link is created.
- [ ] Keyboard operation, focus, screen-reader labels, selection state, dialog behavior, and async announcements work as specified.
- [ ] Errors and empty states tell users what happened, what is known/preserved, and a safe next step without overpromising.
- [ ] Narrow screens provide read-only review only; no authoring, review-state mutation, export/delete, or run-control action is available.
- [ ] Interrupted, invalid, stale, and corrupt checkpoints cannot be resumed silently or destructively.

### Visual and responsive

- [ ] The hero is centered with one conditional CTA; authentic Patrol UI appears below its headline once a real product capture exists.
- [ ] Patrol and Evidence Folio interiors have distinct, content-driven layouts; the interface does not become a generic dashboard/card grid.
- [ ] The Evidence/Audit story uses transparent `assets/cue-evidence-audit-foreground.png` as a separate foreground cutout, alongside `assets/cue-evidence-audit-bg.jpg` as its background.
- [ ] All three JPG backgrounds, the transparent foreground PNG, logo PNG, and favicon PNG use the exact paths and roles in §11; text remains legible, responsive placement is checked, and below-the-fold image loading is not eager by default.
- [ ] Typography, color, focus, spacing, zoom/reflow, reduced motion, and Windows rendering pass reviewed tests.
- [ ] No external asset request is needed for the local product to render its essential UI.

### Privacy and proof

- [ ] No external data transfer is implied or triggered without the separately approved service/payload flow.
- [ ] Evidence provenance and missing/redacted artifacts are clear; raw content is exposed only within the approved boundary.
- [ ] Any release screenshot/video is an authentic capture from the actual Windows product and has passed privacy/redaction review.

## 16. Remaining dependencies and review items

G9 records approval of the four core planning documents on 2026-12-17 (Africa/Lagos). Delegated defaults are not being reopened, and implementation was authorised separately. Remaining dependencies are:

1. A supported Windows 11 x64 24H2+ access route for real Tauri/Omega/Tirion tests, plus a separate Windows 10 compatibility environment if available.
2. Exact local model/provider choice and consent. If a remote provider is considered, disclose the files/context, tool results, telemetry, and cost before any call.
3. Exact SonarQube project/source/report payload and explicit approval before project creation or scan.
4. Actual font packaging/license checks, palette contrast verification, native display-scaling/screen-reader evaluation, and real content-density tests.
5. A real public Quickstart destination before the CTA appears.
6. Use the three section-background JPGs at their mapped GitHub paths; place transparent `assets/cue-evidence-audit-foreground.png` at the §11 path and use `assets/cue-logo.png` / `assets/cue-favicon.png` for the header mark and favicon as specified.
7. **Provider/Sonar status (resolved):** the deployed app now exposes live checks. `/api/provider` verifies the Groq key and model (`openai/gpt-oss-120b`) without exposing them; `/api/sonar-status` verifies the Sonar token and gate (`dr4ken-soul_Cue`, gate OK) server-side. The local `.env` holds `SONAR_ORG`, `SONAR_PROJECT_KEY`, and `GROQ_API_KEY` (secrets are never committed). Vercel masks secret values on read/pull, so the exact Groq token value cannot be re-exported from Vercel.

## 17. Approval and implementation handoff

- [x] User approved `CLAUDE.md`, `APP_BLUEPRINT.md`, `BUILD_GUIDE.md`, and this file as the planning baseline (G9). Delegated defaults were not separately re-opened.
- [x] The four core documents were cross-checked for scope and gate-status consistency in this requested documentation revision.
- [x] This revision records the confirmed section-background JPGs, transparent Evidence/Audit foreground PNG, logo PNG, and favicon PNG with their roles; it is documentation-only and does not claim a new G9 re-review or authorize implementation.
- [x] User separately authorised the implementation and its activities; the submission was made on 2026-12-23 and any further publication remains action-specific.

The frontend is implemented against this specification; remaining work is x64 Windows 11 and Windows 10 checks and a verified public Quickstart.
