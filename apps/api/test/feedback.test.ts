import { describe, expect, test } from "bun:test";

describe("feedback HTTP boundary", () => {
  test("stores usefulness while keeping free text out of plaintext persistence", async () => {
    const routes = await import("../src/routes/feedback.ts").catch(() => null);
    const repositories = await import("../src/concierge-repository.ts").catch(() => null);
    if (!routes || !repositories) throw new Error("Feedback routes are unavailable");

    const repository = new repositories.InMemoryConciergeRepository(idSource());
    repository.seedChart("chart-1", "user-1", "facts-hash");
    repository.seedCompletedReading("reading-1", "chart-1", "user-1");
    const app = routes.createFeedbackApp({
      repository,
      authenticate: () => Promise.resolve("user-1"),
      encryptSensitive: (text: string) => `encrypted:${text.length}`,
    });

    const response = await app.request("/v1/readings/reading-1/feedback", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ usefulness: 5, reaction: "helpful", comment: "private detail" }),
    });

    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({ id: "id-1", status: "recorded" });
    expect(repository.feedback[0]).toMatchObject({
      usefulness: 5,
      reaction: "helpful",
      commentCiphertext: "encrypted:14",
    });
    expect(JSON.stringify(repository.feedback)).not.toContain("private detail");
  });
});

function idSource() {
  let value = 0;
  return () => `id-${++value}`;
}
