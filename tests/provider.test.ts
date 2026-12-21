import { describe, expect, it } from "vitest";
import { GROQ_CHAT_URL, GROQ_DEFAULT_MODEL, interpretTriage, providerConfigFromEnv } from "../src/lib/provider";

describe("provider config", () => {
  it("selects groq only when a key is present", () => {
    expect(providerConfigFromEnv({}).provider).toBe("none");
    expect(providerConfigFromEnv({ GROQ_API_KEY: "gsk_test" }).provider).toBe("groq");
    expect(providerConfigFromEnv({ GROQ_API_KEY: "gsk_test" }).model).toBe(GROQ_DEFAULT_MODEL);
    expect(providerConfigFromEnv({ GROQ_API_KEY: "gsk_test", GROQ_MODEL: "qwen/qwen3.8-27b" }).model).toBe("qwen/qwen3.8-27b");
  });
});

describe("interpretTriage", () => {
  it("falls back to a deterministic local note with no key", async () => {
    const note = await interpretTriage(
      { routeLabel: "Home", checks: ["document-title"], details: ["no title"] },
      { provider: "none", model: "none", apiKey: null },
    );
    expect(note.source).toBe("local");
    expect(note.note).toContain("document-title");
  });

  it("calls Groq's chat endpoint and keeps only the first line", async () => {
    let calledUrl = "";
    const fetchImpl = (async (url: RequestInfo | URL, init?: RequestInit) => {
      calledUrl = String(url);
      const body = JSON.parse(String(init?.body));
      expect(body.model).toBe(GROQ_DEFAULT_MODEL);
      expect(JSON.stringify(body)).not.toContain("secret-in-dom");
      return new Response(JSON.stringify({ choices: [{ message: { content: "Review the missing title on Home.\nsecond line" } }] }), { status: 200 });
    }) as typeof fetch;

    const note = await interpretTriage(
      { routeLabel: "Home", checks: ["document-title"], details: ["no title"] },
      { provider: "groq", model: GROQ_DEFAULT_MODEL, apiKey: "gsk_test" },
      fetchImpl,
    );
    expect(calledUrl).toBe(GROQ_CHAT_URL);
    expect(note.source).toBe("model");
    expect(note.note).toBe("Review the missing title on Home.");
  });

  it("keeps deterministic triage when the provider fails", async () => {
    const fetchImpl = (async () => new Response("bad gateway", { status: 502 })) as typeof fetch;
    const note = await interpretTriage(
      { routeLabel: "Home", checks: ["img-alt"], details: ["missing alt"] },
      { provider: "groq", model: GROQ_DEFAULT_MODEL, apiKey: "gsk_test" },
      fetchImpl,
    );
    expect(note.source).toBe("local");
    expect(note.note).toContain("img-alt");
    expect(note.note).toContain("502");
  });
});
