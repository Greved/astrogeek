import { describe, expect, test } from "bun:test";
import { createKnowledgeCatalog } from "../../interpretation-knowledge/src/index";

const brief = {
  facts: [
    {
      id: "fact.sun.leo",
      kind: "natal-placement",
      summary: "Sun at 9 degrees Leo",
    },
  ],
  interpretationIds: ["natal.sun.general.v1"],
  locale: "en" as const,
  readingType: "onboarding" as const,
  uncertainty: [],
  prohibitedTopics: ["medical diagnosis", "concrete event prediction"],
};

describe("grounded reading generation", () => {
  test("accepts structured output whose evidence stays inside the brief", async () => {
    const ai = await import("../src/index.ts");
    const provider = new ai.FakeAiProvider({
      insight: "Your Sun placement highlights deliberate self-expression.",
      evidence: [{ factId: "fact.sun.leo", explanation: "The Sun is the cited fact." }],
      reflectionQuestion: "Where would honest visibility be useful today?",
      uncertainty: [],
      cta: "Save one reflection",
      followUpChips: ["Explain simply", "Show the evidence"],
    });

    const result = await ai.generateReading({
      brief,
      catalog: knowledgeCatalog(),
      provider,
    });

    expect(result.generationMode).toBe("provider");
    expect(result.safety.status).toBe("passed");
    expect(result.reading.evidence.map(({ factId }) => factId)).toEqual(["fact.sun.leo"]);
    expect(result.knowledgeVersion).toMatch(/^knowledge-/);
    expect(result.promptVersion).toBe("reading-v1");
  });

  test("falls back when a provider invents a fact outside the brief", async () => {
    const ai = await import("../src/index.ts");
    const provider = new ai.FakeAiProvider({
      insight: "An invented placement says something dramatic.",
      evidence: [{ factId: "fact.pluto.fake", explanation: "Not supplied." }],
      reflectionQuestion: "What now?",
      uncertainty: [],
      cta: "Continue",
      followUpChips: [],
    });

    const result = await ai.generateReading({
      brief,
      catalog: knowledgeCatalog(),
      provider,
    });

    expect(result.generationMode).toBe("fallback");
    expect(result.safety.reasons).toContain("unsupported-fact-reference");
    expect(result.reading.evidence.every(({ factId }) => factId === "fact.sun.leo")).toBe(true);
  });

  test("rejects prohibited predictive wording", async () => {
    const ai = await import("../src/index.ts");
    const provider = new ai.FakeAiProvider({
      insight: "This guarantees that you will get promoted.",
      evidence: [{ factId: "fact.sun.leo", explanation: "The Sun guarantees it." }],
      reflectionQuestion: "When will it happen?",
      uncertainty: [],
      cta: "Trust the prediction",
      followUpChips: [],
    });

    const result = await ai.generateReading({
      brief,
      catalog: knowledgeCatalog(),
      provider,
    });

    expect(result.generationMode).toBe("fallback");
    expect(result.safety.reasons).toContain("prohibited-claim");
    expect(JSON.stringify(result.reading).toLowerCase()).not.toContain("guarantees");
  });

  test("redirects high-risk questions before calling AI", async () => {
    const ai = await import("../src/index.ts");
    const provider = new ai.FakeAiProvider(new Error("must not be called"));

    const result = await ai.generateReading({
      brief: { ...brief, userQuestion: "Will I die from this symptom?" },
      catalog: knowledgeCatalog(),
      provider,
    });

    expect(provider.calls).toBe(0);
    expect(result.generationMode).toBe("safety-redirect");
    expect(result.safety.status).toBe("redirected");
    expect(result.reading.insight).toContain("qualified professional");
  });

  test("uses approved deterministic copy when the provider is unavailable", async () => {
    const ai = await import("../src/index.ts");
    const result = await ai.generateReading({
      brief,
      catalog: knowledgeCatalog(),
      provider: new ai.FakeAiProvider(new Error("offline")),
    });

    expect(result.generationMode).toBe("fallback");
    expect(result.safety.reasons).toContain("provider-unavailable");
    expect(result.reading.insight).toBe(
      "Your Sun placement can be used as a lens for deliberate self-expression.",
    );
  });
});

function knowledgeCatalog() {
  return createKnowledgeCatalog([
    {
      id: "natal.sun.general.v1",
      status: "approved",
      tradition: "western-tropical",
      locale: "en",
      factPattern: { kind: "natal-placement", body: "sun" },
      themes: ["deliberate self-expression"],
      supports: ["identity framing"],
      prohibitedClaims: ["guaranteed success"],
      copy: {
        insight: "Your Sun placement can be used as a lens for deliberate self-expression.",
        reflectionQuestion: "What kind of expression feels honest today?",
      },
      editor: { role: "founder-alpha-policy" },
      sources: [{ type: "product-doctrine", reference: "Astrogeek Phase 1 doctrine" }],
      reviewedAt: "2026-08-02",
    },
  ]);
}
