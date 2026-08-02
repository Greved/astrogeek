import { describe, expect, test } from "bun:test";

describe("chart HTTP boundary", () => {
  test("creates one immutable chart per confirmed input and engine version", async () => {
    const routes = await import("../src/routes/charts.ts").catch(() => null);
    const repositories = await import("../src/concierge-repository.ts").catch(() => null);

    expect(routes).not.toBeNull();
    expect(repositories).not.toBeNull();
    if (!routes || !repositories) return;

    const repository = new repositories.InMemoryConciergeRepository(idSource());
    await repository.saveProfile({
      userId: "user-1",
      input: {
        localDate: "1990-07-01",
        localTime: "12:00",
        timeAccuracy: "exact",
        latitude: 40.7128,
        longitude: -74.006,
        timeZone: "America/New_York",
      },
      currentFocus: "self",
    });
    const app = routes.createChartsApp({
      repository,
      authenticate: () => Promise.resolve("user-1"),
    });

    const first = await app.request("/v1/profiles/id-1/charts", { method: "POST" });
    const second = await app.request("/v1/profiles/id-1/charts", { method: "POST" });
    const firstBody: unknown = await first.json();
    const secondBody: unknown = await second.json();

    expect(first.status).toBe(201);
    expect(second.status).toBe(200);
    expect(secondBody).toEqual(firstBody);
    if (!isRecord(firstBody)) throw new Error("Chart response must be an object");
    expect(firstBody).toMatchObject({
      id: "id-2",
      profileId: "id-1",
      houseSystem: "placidus",
      timeConfidence: "high",
    });
    expect(firstBody.factsHash).toMatch(/^[a-f0-9]{64}$/);
  });

  test("omits time-derived facts for an unknown birth time", async () => {
    const routes = await import("../src/routes/charts.ts").catch(() => null);
    const repositories = await import("../src/concierge-repository.ts").catch(() => null);
    if (!routes || !repositories) throw new Error("Chart routes are unavailable");

    const repository = new repositories.InMemoryConciergeRepository(idSource());
    await repository.saveProfile({
      userId: "user-1",
      input: {
        localDate: "1990-07-01",
        timeAccuracy: "unknown",
        latitude: 51.5074,
        longitude: -0.1278,
        timeZone: "Europe/London",
      },
    });
    const app = routes.createChartsApp({
      repository,
      authenticate: () => Promise.resolve("user-1"),
    });

    const response = await app.request("/v1/profiles/id-1/charts", { method: "POST" });
    const body: unknown = await response.json();

    if (!isRecord(body) || !isRecord(body.facts)) throw new Error("Chart response is invalid");
    expect(body).toMatchObject({ houseSystem: "none", timeConfidence: "low" });
    expect(body.facts.angles).toEqual([]);
    expect(body.facts.houses).toEqual([]);
  });
});

function idSource() {
  let value = 0;
  return () => `id-${++value}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
