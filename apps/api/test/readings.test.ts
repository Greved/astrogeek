import { describe, expect, test } from "bun:test";

describe("daily reading HTTP boundary", () => {
  test("queues at most one daily reading for a chart and date", async () => {
    const routes = await import("../src/routes/readings.ts").catch(() => null);
    const repositories = await import("../src/concierge-repository.ts").catch(() => null);
    if (!routes || !repositories) throw new Error("Reading routes are unavailable");

    const repository = new repositories.InMemoryConciergeRepository(idSource());
    repository.seedChart("chart-1", "user-1", "facts-hash");
    const enqueued: string[] = [];
    const app = routes.createReadingsApp({
      repository,
      authenticate: () => Promise.resolve("user-1"),
      today: () => "2026-08-02",
      enqueue: (readingId: string) => {
        enqueued.push(readingId);
        return Promise.resolve();
      },
    });

    const first = await app.request("/v1/charts/chart-1/readings/daily", { method: "POST" });
    const second = await app.request("/v1/charts/chart-1/readings/daily", { method: "POST" });

    expect(first.status).toBe(202);
    expect(second.status).toBe(200);
    expect(await second.json()).toEqual(await first.json());
    expect(enqueued).toEqual(["id-1"]);
  });

  test("accepts bounded follow-up chips and rejects arbitrary chat text", async () => {
    const routes = await import("../src/routes/readings.ts").catch(() => null);
    const repositories = await import("../src/concierge-repository.ts").catch(() => null);
    if (!routes || !repositories) throw new Error("Reading routes are unavailable");

    const repository = new repositories.InMemoryConciergeRepository(idSource());
    repository.seedChart("chart-1", "user-1", "facts-hash");
    repository.seedCompletedReading("reading-1", "chart-1", "user-1");
    const app = routes.createReadingsApp({
      repository,
      authenticate: () => Promise.resolve("user-1"),
      today: () => "2026-08-02",
      enqueue: () => Promise.resolve(),
    });

    const bounded = await app.request("/v1/readings/reading-1/follow-up", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ chip: "show-evidence" }),
    });
    const arbitrary = await app.request("/v1/readings/reading-1/follow-up", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ question: "Tell me anything about my future" }),
    });

    expect(bounded.status).toBe(200);
    expect(await bounded.json()).toMatchObject({ chip: "show-evidence" });
    expect(arbitrary.status).toBe(400);
  });
});

function idSource() {
  let value = 0;
  return () => `id-${++value}`;
}
