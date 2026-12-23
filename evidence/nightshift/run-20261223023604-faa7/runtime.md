# Runtime Status

**Run:** run-20261223023604-faa7 (six-hour night shift)
**Start:** 2026-12-23T02:36:04Z
**End:** 2026-12-23T08:38:34Z (driver exit 0)

## Final Numbers

> - Cycles completed: 72
> - Routes patrolled: 360
> - Work items queued: 360
> - Model triage notes: 76 (rest local fallback, Groq RPD cap)
> - Sonar issues imported: 0
> - Omega CLI runs: 4/19 ok
> - Tirion attempts: 0/24 ok

## Known Issues

> - Groq free-tier daily cap hit around cycle 16. Triage fell back to local notes, Omega and Tirion calls returned 429 / exit 1 for the rest of the window. Provider constraint, not a code bug.
> - All five routes last seen Observed with 1 failing check each.

## Fixes Applied

> - Empty CUE_DATA_DIR bug fixed (commit 7628c4c): blank value now falls back to ~/.cue, runs no longer land in the repo. runs/ ignored in git.

---
