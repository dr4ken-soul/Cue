/**
 * Tirion worker bridge: validates the worktree, invokes the real Tirion CLI
 * headlessly and returns a structured outcome.
 * Never fabricates a patch or a test/Sonar result.
 */
import { tirionBin, tirionRepair } from "./workers.ts";

export interface PatchAttempt {
  ok: boolean;
  attempted: boolean;
  reason: string;
  command: string;
  output: string;
}

export async function attemptPatch(workItemId: string, fileScope: string[], cwd: string): Promise<PatchAttempt> {
  if (!tirionBin()) {
    return {
      ok: false,
      attempted: false,
      reason: "Tirion CLI is not installed on this host.",
      command: "tirion --prompt",
      output: "",
    };
  }
  const prompt = [
    `Cue repair task ${workItemId}.`,
    `Scope: only files under ${fileScope.join(", ")}.`,
    "Fix the failing accessibility checks recorded in the Cue evidence.",
    "Do not run git push. Do not edit outside scope.",
  ].join(" ");
  const result = await tirionRepair(prompt, cwd, fileScope);
  return {
    ok: result.ok,
    attempted: true,
    reason: result.ok ? "Tirion completed." : `Tirion exited with code ${result.exitCode}.`,
    command: result.command,
    output: (result.stdout + result.stderr).slice(-4000),
  };
}
