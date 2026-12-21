import { describe, expect, it } from "vitest";
import { observePage } from "../src/lib/observations";

describe("observePage", () => {
  it("passes a clean page", () => {
    const results = observePage({
      html: '<html lang="en"><head><title>Home</title></head><body><h1>Hi</h1><img alt="x" src="a.png"></body></html>',
      status: 200,
      title: "Home",
      lang: "en",
    });
    expect(results.filter((r) => r.result === "fail")).toHaveLength(0);
  });

  it("fails the exact checks a broken page violates", () => {
    const results = observePage({
      html: '<html><body><h1>A</h1><h1>B</h1><img src="a.png"><button></button></body></html>',
      status: 500,
      title: null,
      lang: null,
    });
    const failed = results.filter((r) => r.result === "fail").map((r) => r.check);
    expect(failed).toEqual(expect.arrayContaining(["http-status", "document-title", "lang-attribute", "img-alt", "empty-button"]));
    expect(results.find((r) => r.check === "single-h1")?.result).toBe("inconclusive");
  });
});
