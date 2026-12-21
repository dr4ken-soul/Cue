import { describe, expect, it } from "vitest";
import { redactText, redactUrl } from "../src/lib/redaction";

describe("redaction", () => {
  it("strips query strings and fragments from URLs", () => {
    expect(redactUrl("https://app.example.com/checkout?token=abc#step2")).toBe("https://app.example.com/checkout");
  });

  it("redacts secrets and URL params inside free text", () => {
    const out = redactText("failed at https://x.dev/a?session=1 with api_key: sk-123 and password=hunter2");
    expect(out).not.toContain("session=1");
    expect(out).not.toContain("sk-123");
    expect(out).not.toContain("hunter2");
    expect(out).toContain("[redacted]");
  });

  it("leaves clean text alone", () => {
    expect(redactText("Route state r2 observed.")).toBe("Route state r2 observed.");
  });
});
