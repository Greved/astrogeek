import { describe, expect, test } from "bun:test";
import type { BodyPosition, ChartFacts } from "../src/contracts";

const natalChart: ChartFacts = {
  engineVersion: "test-engine",
  zodiac: "tropical",
  houseSystem: "none",
  instantUtc: "1990-07-01T16:00:00Z",
  timeConfidence: "low",
  bodies: [
    body("sun", 0),
    body("moon", 60),
    body("mercury", 120),
    body("venus", 180),
    body("mars", 240),
    body("jupiter", 300),
  ],
  angles: [],
  houses: [],
  aspects: [],
};

describe("daily transits", () => {
  test("detects transit-to-natal aspects without confusing the two sides", async () => {
    const engine = await import("../src/index.ts");

    const aspects = engine.detectTransitAspects(
      [body("saturn", 1), body("mars", 92)],
      natalChart.bodies,
    );

    expect(aspects).toContainEqual({
      transitBody: "saturn",
      natalBody: "sun",
      type: "conjunction",
      exactAngle: 0,
      separation: 1,
      orb: 1,
    });
    expect(aspects).toContainEqual({
      transitBody: "mars",
      natalBody: "sun",
      type: "square",
      exactAngle: 90,
      separation: 92,
      orb: 2,
    });
  });

  test("ranks the daily choice deterministically with stable tie-breaking", async () => {
    const engine = await import("../src/index.ts");
    const aspects = [
      transitAspect("mars", "moon", "square", 1),
      transitAspect("saturn", "sun", "opposition", 1),
      transitAspect("jupiter", "sun", "trine", 0.25),
    ];

    const first = engine.rankTransitAspects(aspects);
    const second = engine.rankTransitAspects([...aspects].reverse());

    expect(first).toEqual(second);
    expect(first.map(({ transitBody }) => transitBody)).toEqual(["saturn", "mars", "jupiter"]);
    expect(first[0]?.score).toBeGreaterThan(first[1]?.score ?? 0);
  });

  test("labels ingress and station events from deterministic snapshots", async () => {
    const engine = await import("../src/index.ts");
    const before = [body("mercury", 29.9, false), body("saturn", 100, true)];
    const after = [body("mercury", 30.1, false), body("saturn", 100.01, false)];

    expect(engine.detectSkyEvents(before, after)).toEqual([
      {
        body: "mercury",
        type: "ingress",
        fromSign: "aries",
        toSign: "taurus",
      },
      {
        body: "saturn",
        type: "station",
        retrograde: false,
      },
    ]);
  });

  test("calculates a reproducible current sky and personalized daily selection", async () => {
    const engine = await import("../src/index.ts");

    const first = engine.calculateDailyTransits(natalChart, new Date("2026-08-02T12:00:00Z"));
    const second = engine.calculateDailyTransits(natalChart, new Date("2026-08-02T12:00:00Z"));

    expect(first).toEqual(second);
    expect(first.instantUtc).toBe("2026-08-02T12:00:00.000Z");
    expect(first.bodies).toHaveLength(10);
    expect(first.rankedAspects.length).toBeGreaterThan(0);
    expect(first.selected).toEqual(first.rankedAspects[0] ?? null);
  });
});

function body(bodyId: BodyPosition["body"], longitude: number, retrograde = false): BodyPosition {
  const signs = [
    "aries",
    "taurus",
    "gemini",
    "cancer",
    "leo",
    "virgo",
    "libra",
    "scorpio",
    "sagittarius",
    "capricorn",
    "aquarius",
    "pisces",
  ] as const;
  return {
    body: bodyId,
    longitude,
    latitude: 0,
    sign: signs[Math.floor(longitude / 30)] ?? "aries",
    degreeInSign: longitude % 30,
    retrograde,
  };
}

function transitAspect(
  transitBody: BodyPosition["body"],
  natalBody: BodyPosition["body"],
  type: "conjunction" | "sextile" | "square" | "trine" | "opposition",
  orb: number,
) {
  const exactAngles = {
    conjunction: 0,
    sextile: 60,
    square: 90,
    trine: 120,
    opposition: 180,
  };
  return {
    transitBody,
    natalBody,
    type,
    exactAngle: exactAngles[type],
    separation: exactAngles[type] + orb,
    orb,
  };
}
