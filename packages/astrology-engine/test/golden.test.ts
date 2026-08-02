import { describe, expect, test } from "bun:test";
import { loadChartCatalog } from "../../test-fixtures/src/chart-catalog.ts";
import { calculateNatalChart, hashFacts } from "../src/index.ts";

describe("golden chart catalog", () => {
  test("covers the Phase 1 calculation matrix with source-labelled fixtures", async () => {
    const catalog = await loadChartCatalog();
    const tags = new Set(catalog.flatMap(({ matrixTags }) => matrixTags));

    expect(catalog.length).toBeGreaterThanOrEqual(100);
    expect(new Set(catalog.map(({ id }) => id)).size).toBe(catalog.length);
    for (const requiredTag of [
      "century-19",
      "century-20",
      "century-21",
      "northern",
      "southern",
      "equatorial",
      "polar-adjacent",
      "dst-transition",
      "leap-day",
      "time-exact",
      "time-approximate",
      "time-unknown",
      "sign-boundary",
      "placidus",
      "whole-sign-fallback",
    ]) {
      expect(tags.has(requiredTag)).toBe(true);
    }
    for (const fixture of catalog) {
      expect(fixture.source.positions).toBe("Astronomy Engine 2.1.19");
      expect(fixture.source.timeZones).toContain("IANA");
      expect(fixture.source.toleranceDegrees).toBeGreaterThan(0);
    }
  });

  test("reproduces every immutable chart within its recorded tolerance", async () => {
    const catalog = await loadChartCatalog();

    for (const fixture of catalog) {
      const actual = calculateNatalChart(fixture.input, fixture.options);
      const tolerance = fixture.source.toleranceDegrees;

      expect(actual.engineVersion).toBe(fixture.expected.engineVersion);
      expect(actual.houseSystem).toBe(fixture.expected.houseSystem);
      expect(actual.instantUtc).toBe(fixture.expected.instantUtc);
      expect(actual.timeConfidence).toBe(fixture.expected.timeConfidence);
      expect(actual.bodies).toHaveLength(fixture.expected.bodies.length);
      expect(actual.angles).toHaveLength(fixture.expected.angles.length);
      expect(actual.houses).toHaveLength(fixture.expected.houses.length);
      actual.bodies.forEach((position, index) => {
        const expected = fixture.expected.bodies[index];
        expect(expected?.body).toBe(position.body);
        expect(expected?.sign).toBe(position.sign);
        expect(expected?.retrograde).toBe(position.retrograde);
        expect(
          Math.abs(position.longitude - (expected?.longitude ?? Number.NaN)),
        ).toBeLessThanOrEqual(tolerance);
        expect(
          Math.abs(position.latitude - (expected?.latitude ?? Number.NaN)),
        ).toBeLessThanOrEqual(tolerance);
      });
      expect(hashFacts(actual)).toBe(fixture.expectedHash);
    }
  }, 30_000);
});
