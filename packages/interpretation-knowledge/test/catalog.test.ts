import { describe, expect, test } from "bun:test";

describe("interpretation knowledge catalog", () => {
  test("retrieves only approved, versioned units", async () => {
    const knowledge = await import("../src/index.ts");
    const catalog = knowledge.createKnowledgeCatalog([
      unit("natal.sun.sign.leo.v1", "approved"),
      unit("natal.moon.sign.cancer.v1", "draft"),
      unit("natal.ascendant.sign.aries.v1", "rejected"),
    ]);

    expect(
      catalog
        .getApproved([
          "natal.sun.sign.leo.v1",
          "natal.moon.sign.cancer.v1",
          "natal.ascendant.sign.aries.v1",
        ])
        .map(({ id }) => id),
    ).toEqual(["natal.sun.sign.leo.v1"]);
    expect(catalog.version).toMatch(/^knowledge-/);
  });

  test("loads the checked-in English YAML without exposing unapproved drafts", async () => {
    const knowledge = await import("../src/index.ts");
    const catalog = await knowledge.loadEnglishKnowledge();

    expect(catalog.approvedUnits.length).toBeGreaterThan(0);
    expect(catalog.approvedUnits.every(({ status }) => status === "approved")).toBe(true);
    expect(catalog.approvedUnits.every(({ sources }) => sources.length > 0)).toBe(true);
  });
});

function unit(id: string, status: "draft" | "approved" | "rejected") {
  return {
    id,
    status,
    tradition: "western-tropical" as const,
    locale: "en" as const,
    factPattern: { body: "sun", sign: "leo" },
    themes: ["creative self-expression"],
    supports: ["identity framing"],
    prohibitedClaims: ["guaranteed leadership"],
    copy: {
      insight: "Visibility can feel energizing when it serves honest expression.",
      reflectionQuestion: "Where would honest expression feel useful today?",
    },
    editor: { role: "founder-draft" },
    sources: [{ type: "product-doctrine", reference: "Astrogeek Phase 1 doctrine" }],
    reviewedAt: "2026-08-02",
  };
}
