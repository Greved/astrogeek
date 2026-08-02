import { describe, expect, test } from "bun:test";

describe("astrology geometry", () => {
  test("normalizes longitudes into a stable half-open circle", async () => {
    const engine = await import("../src/index.ts").catch(() => null);

    expect(engine).not.toBeNull();
    if (!engine) return;

    expect([-721, -1, 0, 360, 721].map(engine.normalizeLongitude)).toEqual([359, 359, 0, 0, 1]);
  });

  test("assigns exact zodiac boundaries without overlap", async () => {
    const engine = await import("../src/index.ts").catch(() => null);

    expect(engine).not.toBeNull();
    if (!engine) return;

    expect(engine.zodiacPosition(0)).toEqual({ sign: "aries", degreeInSign: 0 });
    expect(engine.zodiacPosition(29.999)).toEqual({
      sign: "aries",
      degreeInSign: 29.999,
    });
    expect(engine.zodiacPosition(30)).toEqual({ sign: "taurus", degreeInSign: 0 });
    expect(engine.zodiacPosition(359.5)).toEqual({
      sign: "pisces",
      degreeInSign: 29.5,
    });
  });

  test("detects each major aspect once with symmetric separation", async () => {
    const engine = await import("../src/index.ts").catch(() => null);

    expect(engine).not.toBeNull();
    if (!engine) return;

    expect(engine.angularDistance(10, 350)).toBe(20);
    expect(engine.angularDistance(350, 10)).toBe(20);

    const aspects = engine.detectMajorAspects([
      { body: "sun", longitude: 10 },
      { body: "moon", longitude: 70 },
      { body: "mars", longitude: 101 },
      { body: "saturn", longitude: 190 },
    ]);

    expect(aspects).toEqual([
      {
        firstBody: "sun",
        secondBody: "moon",
        type: "sextile",
        exactAngle: 60,
        separation: 60,
        orb: 0,
      },
      {
        firstBody: "sun",
        secondBody: "mars",
        type: "square",
        exactAngle: 90,
        separation: 91,
        orb: 1,
      },
      {
        firstBody: "sun",
        secondBody: "saturn",
        type: "opposition",
        exactAngle: 180,
        separation: 180,
        orb: 0,
      },
      {
        firstBody: "moon",
        secondBody: "saturn",
        type: "trine",
        exactAngle: 120,
        separation: 120,
        orb: 0,
      },
      {
        firstBody: "mars",
        secondBody: "saturn",
        type: "square",
        exactAngle: 90,
        separation: 89,
        orb: 1,
      },
    ]);
  });
});
