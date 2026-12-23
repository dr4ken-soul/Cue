# Review: task-r-setup-1 (Tirion candidate fa84ba8)

Reviewer: Claude Code, operating Cue on the repository owner's instruction (2026-12-23).
Decision: approved for promotion; the SonarQube Cloud gate decides the rest.

What the change does: `src/App.tsx` now selects the screen from the URL path on
first load, updates the URL with `history.pushState` on in-app navigation and
restores the screen on the browser back button. The rendered re-patrol shows each
manifest route rendering its own `<h1>`, with no new failing checks.

Checked: only `src/App.tsx` changes; no hidden or visually removed content; no
test changes; typecheck, lint, 33/33 tests and the build pass in an isolated worktree.

Notes for follow-up (not regressions):
- `/patch` is not mapped because it is not an approved manifest route; navigating there sets the URL to `/`.
- Screen changes made by the reducer itself (manifest loaded, crash to Recovery) do not update the URL yet.
- `pushUrlForSurface` uses a nested conditional, and `surfaceFromPath` and `navigate` have no JSDoc.
