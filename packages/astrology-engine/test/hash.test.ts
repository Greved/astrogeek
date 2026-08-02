import { describe, expect, test } from "bun:test";

describe("fact hashing", () => {
  test("canonicalizes object keys while preserving meaningful array order", async () => {
    const engine = await import("../src/index.ts");

    const first = engine.hashFacts({ version: 1, facts: { moon: 2, sun: 1 } });
    const reordered = engine.hashFacts({ facts: { sun: 1, moon: 2 }, version: 1 });
    const changedArray = engine.hashFacts({ facts: [2, 1], version: 1 });
    const originalArray = engine.hashFacts({ facts: [1, 2], version: 1 });

    expect(first).toMatch(/^[a-f0-9]{64}$/);
    expect(first).toBe(reordered);
    expect(changedArray).not.toBe(originalArray);
  });
});
