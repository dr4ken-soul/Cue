# Review: task-r-setup-1, round 3 (Tirion candidate f215d12)

Reviewer: Claude Code, operating Cue on the repository owner's instruction (2026-12-23).
Decision: approved for promotion; the SonarQube Cloud gate decides the rest.

Round history:
- Round 1 (`task-r-setup-1`): candidate passed every local gate, was promoted, and SonarQube Cloud failed the gate on that commit (14 findings, all in scripts written the same hour by Claude Code, none in the candidate). The loop reverted it on main as its policy requires.
- Round 2 (`task-r-setup-1-round2`): two candidates failed `tsc` and were rejected before review.
- Round 3 (this folder): attempts 1 and 2 failed `tsc`; attempt 3, given the previous compiler errors, passed typecheck, lint, 33/33 tests, the build and the rendered re-patrol.

What the change does: `src/App.tsx` selects the screen from the URL path on first load,
updates the URL with `history.pushState` on in-app navigation and restores the screen
on the browser back button. Each manifest route now renders its own `<h1>`.

Checked: only `src/App.tsx` changes; no hidden content; no test changes.

Notes for follow-up (not regressions):
- `navigate("patch")` pushes `/patch`, but `/patch` is not read back on reload (it is not an approved manifest route).
- Reducer-driven screen changes (manifest loaded, crash to Recovery) do not update the URL yet.
- The two inline `switch` mappings could be one lookup table; the inline arrow functions have comments rather than JSDoc.
