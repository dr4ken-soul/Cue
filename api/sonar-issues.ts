// Vercel serverless function: return the SonarQube Cloud issues for the Cue
// project so they can be fixed. Token stays server-side, never exposed.
import type { JsonResponse } from "./_http.ts";

export default async function handler(_req: unknown, res: JsonResponse): Promise<void> {
  const token = (process.env.SONAR_TOKEN ?? "").trim();
  const project = (process.env.SONAR_PROJECT_KEY ?? "").trim();
  if (!token || !project) {
    res.status(200).json({ configured: false, detail: "Sonar env not fully set." });
    return;
  }
  try {
    const r = await fetch(
      `https://sonarcloud.io/api/issues/search?componentKeys=${encodeURIComponent(project)}&ps=100&types=BUG,VULNERABILITY,CODE_SMELL`,
      { headers: { Authorization: `Bearer ${token}` } },
    );
    if (!r.ok) {
      res.status(200).json({ configured: true, error: `HTTP ${r.status}` });
      return;
    }
    const d = (await r.json()) as {
      total?: number;
      issues?: Array<{
        key: string;
        rule?: string;
        type?: string;
        severity?: string;
        component?: string;
        line?: number | null;
        message?: string;
      }>;
    };
    res.status(200).json({
      configured: true,
      total: d.total ?? 0,
      issues: (d.issues ?? []).map((i) => ({
        key: i.key,
        rule: i.rule,
        type: i.type,
        severity: i.severity,
        component: i.component?.replace("dr4ken-soul_Cue:", ""),
        line: i.line ?? null,
        message: i.message,
      })),
    });
  } catch {
    res.status(200).json({ configured: true, error: "UNREACHABLE" });
  }
}
