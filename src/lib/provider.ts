/**
 * Optional model-provider integration (Groq).
 * The provider only interprets already-recorded observations into a one-line
 * triage note. It never sees raw DOM/page text, never produces a verdict, and
 * its output is stored as a separate interpretation, never merged into the raw
 * observation (APP_BLUEPRINT.md data invariant 2).
 */
import { redactText } from "./redaction.ts";

/** Groq OpenAI-compatible chat endpoint (docs: console.groq.com). */
export const GROQ_CHAT_URL = "https://api.groq.com/openai/v1/chat/completions";
/** Default free-tier chat model researched Dec 2026. */
export const GROQ_DEFAULT_MODEL = "openai/gpt-oss-120b";

export interface ProviderConfig {
  provider: "groq" | "none";
  model: string;
  apiKey: string | null;
}

export function providerConfigFromEnv(env: Record<string, string | undefined>): ProviderConfig {
  const key = env.GROQ_API_KEY?.trim();
  const model = env.GROQ_MODEL?.trim() || GROQ_DEFAULT_MODEL;
  return key ? { provider: "groq", model, apiKey: key } : { provider: "none", model, apiKey: null };
}

export interface TriageInput {
  routeLabel: string;
  checks: string[];
  details: string[];
}

export interface TriageNote {
  note: string;
  source: "model" | "local";
  model: string;
}

const SYSTEM_PROMPT =
  "You summarize accessibility observations for a developer triage queue. " +
  "Reply with one plain sentence. No verdicts, no scores, no compliance claims, no markdown.";

/**
 * Produce a one-line triage note. Without a key, or on any provider failure,
 * fall back to a deterministic local sentence. Never fabricates model output.
 */
export async function interpretTriage(
  input: TriageInput,
  config: ProviderConfig,
  fetchImpl: typeof fetch = fetch,
): Promise<TriageNote> {
  const failed = input.checks.length;
  const localNote =
    failed === 0
      ? `No failing check was recorded for ${input.routeLabel}.`
      : `${failed} check(s) need review on ${input.routeLabel}: ${input.checks.join(", ")}.`;

  if (config.provider !== "groq" || !config.apiKey) {
    return { note: localNote, source: "local", model: "none" };
  }

  const userContent = redactText(
    [
      `Route: ${input.routeLabel}`,
      `Failing checks: ${input.checks.join(", ") || "none"}`,
      `Details: ${input.details.join(" | ") || "none"}`,
    ].join("\n"),
  );

  try {
    const res = await fetchImpl(GROQ_CHAT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.model,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: userContent },
        ],
        temperature: 0.2,
        max_tokens: 120,
      }),
    });
    if (!res.ok) {
      return { note: `${localNote} Model unavailable (HTTP ${res.status}); deterministic triage kept.`, source: "local", model: config.model };
    }
    const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
    const text = data.choices?.[0]?.message?.content?.trim();
    if (!text) {
      return { note: `${localNote} Model returned no text; deterministic triage kept.`, source: "local", model: config.model };
    }
    return { note: redactText(text.split("\n")[0]).slice(0, 300), source: "model", model: config.model };
  } catch {
    return { note: `${localNote} Model unreachable; deterministic triage kept.`, source: "local", model: config.model };
  }
}
