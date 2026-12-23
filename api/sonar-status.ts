// Vercel serverless function: verify the SonarQube Cloud token and project
// gate, server-side, without ever exposing the token in the response.
// Uses the deployment env (SONAR_TOKEN / SONAR_ORG / SONAR_PROJECT_KEY).
import type { JsonResponse } from "./_http.ts";

export default async function handler(_req: unknown, res: JsonResponse): Promise<void> {
  const token = (process.env.SONAR_TOKEN ?? "").trim();
  const org = (process.env.SONAR_ORG ?? "").trim();
  const project = (process.env.SONAR_PROJECT_KEY ?? "").trim();

  if (!token || !org || !project) {
    res.status(200).json({
      configured: false,
      detail: "Sonar env vars are not fully set in this deployment (need SONAR_TOKEN, SONAR_ORG, SONAR_PROJECT_KEY).",
    });
    return;
  }

  try {
    // Gate status is public, but we pass the token to prove it's valid.
    const gate = await fetch(
      `https://sonarcloud.io/api/qualitygates/project_status?projectKey=${encodeURIComponent(project)}`,
      { headers: { Authorization: `Bearer ${token}` } },
    );
    if (gate.status === 401 || gate.status === 403) {
      res.status(200).json({ configured: true, tokenValid: false, detail: `Sonar rejected the token (HTTP ${gate.status}).` });
      return;
    }
    const gateData = (await gate.json()) as { projectStatus?: { status?: string } };
    const measure = await fetch(
      `https://sonarcloud.io/api/measures/component?component=${encodeURIComponent(project)}&metricKeys=ncloc,bugs,vulnerabilities,code_smells,coverage`,
      { headers: { Authorization: `Bearer ${token}` } },
    );
    const measureData = (await measure.json()) as { component?: { measures?: Array<{ metric: string; value: string }> } };
    const m: Record<string, string> = {};
    for (const x of (measureData.component?.measures ?? [])) m[x.metric] = x.value;
    res.status(200).json({
      configured: true,
      tokenValid: true,
      org,
      project,
      gate: gateData.projectStatus?.status ?? "unknown",
      measures: m,
    });
  } catch {
    res.status(200).json({ configured: true, tokenValid: "unreached", detail: "Sonar API unreachable from this deployment." });
  }
}
