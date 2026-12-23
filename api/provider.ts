// Vercel serverless function: live provider check.
// Reads MODEL_PROVIDER / GROQ_MODEL / GROQ_API_KEY from the deployment env,
// asks Groq whether the key is accepted and whether the model exists.
// Never returns or logs the key.
import type { JsonResponse } from "./_http.ts";

export default async function handler(_req: unknown, res: JsonResponse): Promise<void> {
  const provider = (process.env.MODEL_PROVIDER ?? "").trim() || "none";
  const model = (process.env.GROQ_MODEL ?? "").trim() || "openai/gpt-oss-120b";
  const key = (process.env.GROQ_API_KEY ?? "").trim();

  if (provider !== "groq" || !key) {
    res.status(200).json({
      provider,
      model,
      keyPresent: Boolean(key),
      live: false,
      status: null,
      detail: "No GROQ_API_KEY is set in this deployment. Deterministic local triage is used.",
    });
    return;
  }

  try {
    const r = await fetch("https://api.groq.com/openai/v1/models", {
      headers: { Authorization: `Bearer ${key}` },
    });
    if (!r.ok) {
      res.status(200).json({
        provider,
        model,
        keyPresent: true,
        live: false,
        status: r.status,
        detail: `Provider rejected the key (HTTP ${r.status}).`,
      });
      return;
    }
    const data = (await r.json()) as { data?: Array<{ id?: string }> };
    const ids = (data.data ?? []).map((m) => m.id ?? "");
    const hasModel = ids.includes(model);
    res.status(200).json({
      provider,
      model,
      keyPresent: true,
      live: hasModel,
      status: r.status,
      detail: hasModel
        ? `Key accepted; model ${model} is listed by the provider.`
        : `Key accepted, but ${model} is not in the provider's current model list.`,
    });
  } catch {
    res.status(200).json({
      provider,
      model,
      keyPresent: true,
      live: false,
      status: null,
      detail: "Provider unreachable. Deterministic local triage is used.",
    });
  }
}
