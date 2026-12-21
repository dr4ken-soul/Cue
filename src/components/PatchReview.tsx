import type { CueState } from "../lib/state";

/**
 * Patch Review. A candidate is never verified until tests and the unchanged
 * Sonar gate both pass, so promotion stays disabled while either is not passed.
 */
export function PatchReview(props: { state: CueState }) {
  const { state } = props;
  return (
    <section aria-labelledby="patch-title" className="surface">
      <h1 id="patch-title">Patch Review</h1>
      <p className="lede">
        Each candidate keeps its source evidence, the Tirion worker identity, the
        attempt number and the actual diff. Test status, Sonar gate status and
        human review stay separate.
      </p>
      {state.patches.length === 0 ? (
        <p className="empty">
          No patch candidate exists for this run. Tirion has not returned a
          change, so nothing can be reviewed or promoted.
        </p>
      ) : (
        <ul className="patch-list">
          {state.patches.map((p) => {
            const verified = p.testsStatus === "passed" && p.sonarStatus === "passed";
            return (
              <li key={p.workItemId} className="patch-item">
                <dl className="facts">
                  <dt>Work item</dt>
                  <dd className="mono">{p.workItemId}</dd>
                  <dt>Branch / worktree</dt>
                  <dd className="mono">{p.branch}</dd>
                  <dt>Diff hash</dt>
                  <dd className="mono">{p.diffHash}</dd>
                  <dt>Changed files</dt>
                  <dd>{p.changedFiles.join(", ") || "none"}</dd>
                  <dt>Tests</dt>
                  <dd>{p.testsStatus}</dd>
                  <dt>Sonar quality gate</dt>
                  <dd>{p.sonarStatus}</dd>
                  <dt>Patch state</dt>
                  <dd>{verified ? "Verified candidate" : p.state === "Verified candidate" ? "Unverified (checks incomplete)" : p.state}</dd>
                </dl>
                <div className="button-row">
                  <button type="button" className="button-primary" disabled={!verified}>
                    Promote (requires your approval)
                  </button>
                  <button type="button" className="button-secondary" disabled={!verified}>
                    Reject
                  </button>
                </div>
                {!verified && (
                  <p className="help">
                    Promotion is disabled until tests and the unchanged Sonar gate pass.
                    A green gate would still not be an accessibility verdict.
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
