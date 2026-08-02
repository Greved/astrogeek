import { describe, expect, test } from "bun:test";

describe("birth-time resolution", () => {
  test("uses historical IANA offsets for exact local birth time", async () => {
    const engine = await import("../src/index.ts").catch(() => null);

    expect(engine).not.toBeNull();
    if (!engine) return;
    expect(typeof engine.resolveBirthInstant).toBe("function");
    if (typeof engine.resolveBirthInstant !== "function") return;

    expect(
      engine.resolveBirthInstant({
        localDate: "1990-07-01",
        localTime: "12:00",
        timeAccuracy: "exact",
        latitude: 40.7128,
        longitude: -74.006,
        timeZone: "America/New_York",
      }),
    ).toEqual({
      instantUtc: "1990-07-01T16:00:00Z",
      timeConfidence: "high",
      hasReliableTime: true,
    });
  });

  test("uses local noon and low confidence when birth time is unknown", async () => {
    const engine = await import("../src/index.ts").catch(() => null);

    expect(engine).not.toBeNull();
    if (!engine) return;
    expect(typeof engine.resolveBirthInstant).toBe("function");
    if (typeof engine.resolveBirthInstant !== "function") return;

    expect(
      engine.resolveBirthInstant({
        localDate: "1990-07-01",
        timeAccuracy: "unknown",
        latitude: 51.5074,
        longitude: -0.1278,
        timeZone: "Europe/London",
      }),
    ).toEqual({
      instantUtc: "1990-07-01T11:00:00Z",
      timeConfidence: "low",
      hasReliableTime: false,
    });
  });

  test("rejects nonexistent or ambiguous exact civil times", async () => {
    const engine = await import("../src/index.ts").catch(() => null);

    expect(engine).not.toBeNull();
    if (!engine) return;
    expect(typeof engine.resolveBirthInstant).toBe("function");
    if (typeof engine.resolveBirthInstant !== "function") return;

    expect(() =>
      engine.resolveBirthInstant({
        localDate: "2024-03-10",
        localTime: "02:30",
        timeAccuracy: "exact",
        latitude: 40.7128,
        longitude: -74.006,
        timeZone: "America/New_York",
      }),
    ).toThrow("Birth time does not identify one valid civil instant");
    expect(() =>
      engine.resolveBirthInstant({
        localDate: "2024-11-03",
        localTime: "01:30",
        timeAccuracy: "exact",
        latitude: 40.7128,
        longitude: -74.006,
        timeZone: "America/New_York",
      }),
    ).toThrow("Birth time does not identify one valid civil instant");
  });
});
