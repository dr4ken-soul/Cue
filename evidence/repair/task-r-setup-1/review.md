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

## Evidence correction (2026-12-23 19:40Z)

At 19:14:45Z a local test imported `scripts/repair.ts`, which then also started a
repair loop without the `.env` file. That stray run overwrote `result.json` and
`tirion-attempt-1.jsonl` in this folder and added a `tirion-attempt-2.jsonl`
("no provider is configured"). It was committed by mistake in ab54301.
Restored: `tirion-attempt-1.jsonl` from commit f6a6cc0; `result.json` as printed
by the promotion step at 19:13:50Z (status `reverted`, Sonar gate `ERROR`);
`repair.log` rebuilt from the loop's own console output, which prints the same
lines. The stray `tirion-attempt-2.jsonl` was removed. `scripts/repair.ts` now
runs only when executed directly, so importing it cannot start a loop again.
