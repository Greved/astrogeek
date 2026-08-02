import { describe, expect, test } from "bun:test";

const exactBirth = {
  localDate: "1990-07-01",
  localTime: "12:00",
  timeAccuracy: "exact" as const,
  latitude: 40.7128,
  longitude: -74.006,
  timeZone: "America/New_York",
};

describe("natal chart calculation", () => {
  test("uses Placidus by default and matches pinned Swiss Ephemeris cusps", async () => {
    const engine = await import("../src/index.ts").catch(() => null);

    expect(engine).not.toBeNull();
    if (!engine) return;

    const chart = engine.calculateNatalChart(exactBirth);

    expect(chart.houseSystem).toBe("placidus");
    const swissEphemerisCusps = [
      176.380919, 202.115514, 232.32245, 265.815272, 299.456902, 330.048095, 356.380919, 22.115514,
      52.32245, 85.815272, 119.456902, 150.048095,
    ];
    expect(chart.houses).toHaveLength(swissEphemerisCusps.length);
    chart.houses.forEach(({ longitude }, index) => {
      expect(longitude).toBeCloseTo(swissEphemerisCusps[index] ?? Number.NaN, 4);
    });
  });

  test("falls back to Whole Sign when Placidus is undefined near a polar circle", async () => {
    const engine = await import("../src/index.ts").catch(() => null);

    expect(engine).not.toBeNull();
    if (!engine) return;

    const chart = engine.calculateNatalChart({
      ...exactBirth,
      latitude: 69.6492,
      longitude: 18.9553,
      timeZone: "Europe/Oslo",
      localTime: "18:00",
    });

    expect(chart.houseSystem).toBe("whole-sign");
    expect(chart.houses).toHaveLength(12);
    expect(chart.houses[0]?.degreeInSign).toBe(0);
  });

  test("calculates pinned geocentric bodies, angles, whole-sign houses, and aspects", async () => {
    const engine = await import("../src/index.ts").catch(() => null);

    expect(engine).not.toBeNull();
    if (!engine) return;
    expect(typeof engine.calculateNatalChart).toBe("function");
    if (typeof engine.calculateNatalChart !== "function") return;

    const chart = engine.calculateNatalChart(exactBirth, { houseSystem: "whole-sign" });
    const sun = chart.bodies.find(({ body }) => body === "sun");
    const moon = chart.bodies.find(({ body }) => body === "moon");
    const saturn = chart.bodies.find(({ body }) => body === "saturn");

    expect(chart.engineVersion).toBe("astrogeek-0.1.0+astronomy-engine-2.1.19");
    expect(chart.instantUtc).toBe("1990-07-01T16:00:00Z");
    expect(chart.zodiac).toBe("tropical");
    expect(chart.houseSystem).toBe("whole-sign");
    expect(chart.timeConfidence).toBe("high");
    expect(chart.bodies).toHaveLength(10);
    expect(sun).toMatchObject({
      longitude: 99.558352,
      latitude: -0.000021,
      sign: "cancer",
      degreeInSign: 9.558352,
      retrograde: false,
    });
    expect(moon).toMatchObject({
      longitude: 208.996719,
      sign: "libra",
      retrograde: false,
    });
    expect(saturn).toMatchObject({
      longitude: 292.973443,
      sign: "capricorn",
      retrograde: true,
    });
    expect(chart.angles).toEqual([
      {
        angle: "ascendant",
        longitude: 176.38092,
        sign: "virgo",
        degreeInSign: 26.38092,
      },
      {
        angle: "midheaven",
        longitude: 85.815273,
        sign: "gemini",
        degreeInSign: 25.815273,
      },
    ]);
    expect(chart.houses).toHaveLength(12);
    expect(chart.houses[0]).toEqual({
      house: 1,
      longitude: 150,
      sign: "virgo",
      degreeInSign: 0,
    });
    expect(chart.houses[11]).toEqual({
      house: 12,
      longitude: 120,
      sign: "leo",
      degreeInSign: 0,
    });
    expect(chart.aspects.length).toBeGreaterThan(0);
  });

  test("omits angles and houses when birth time is unknown", async () => {
    const engine = await import("../src/index.ts").catch(() => null);

    expect(engine).not.toBeNull();
    if (!engine) return;
    expect(typeof engine.calculateNatalChart).toBe("function");
    if (typeof engine.calculateNatalChart !== "function") return;

    const chart = engine.calculateNatalChart({
      localDate: "1990-07-01",
      timeAccuracy: "unknown",
      latitude: 40.7128,
      longitude: -74.006,
      timeZone: "America/New_York",
    });

    expect(chart.timeConfidence).toBe("low");
    expect(chart.houseSystem).toBe("none");
    expect(chart.angles).toEqual([]);
    expect(chart.houses).toEqual([]);
    expect(chart.bodies).toHaveLength(10);
  });
});
