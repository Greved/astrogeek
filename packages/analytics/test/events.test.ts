import { describe, expect, test } from "bun:test";
import {
  AnalyticsEventSchema,
  createAnalyticsClient,
  parseAnalyticsEvent,
  type AnalyticsSink,
} from "../src";

describe("privacy-safe analytics catalog", () => {
  test("accepts a versioned allowlisted event", () => {
    const event = parseAnalyticsEvent({
      name: "chart_calculated",
      version: 1,
      occurredAt: "2026-08-02T18:00:00.000Z",
      actorId: "actor_01",
      sessionId: "session_01",
      properties: {
        engineVersion: "astronomy-engine-2.1.19",
        market: "en-global",
        status: "success",
        durationMs: 84,
        birthTimePrecision: "unknown",
        houseFallback: "omitted",
      },
    });

    expect(event.name).toBe("chart_calculated");
    expect(event.properties).not.toHaveProperty("birthTime");
  });

  test.each([
    ["birthDate", "1990-01-01"],
    ["birthTime", "12:34"],
    ["latitude", 51.5],
    ["email", "person@example.com"],
    ["journalText", "private reflection"],
    ["question", "Will this happen?"],
    ["errorMessage", "raw provider error"],
  ])("rejects prohibited property %s", (key, value) => {
    expect(() =>
      AnalyticsEventSchema.parse({
        name: "chart_calculated",
        version: 1,
        occurredAt: "2026-08-02T18:00:00.000Z",
        properties: {
          engineVersion: "engine-v1",
          status: "success",
          durationMs: 10,
          birthTimePrecision: "exact",
          houseFallback: "none",
          [key]: value,
        },
      }),
    ).toThrow();
  });

  test("allows only bounded feedback, never comments", () => {
    expect(() =>
      parseAnalyticsEvent({
        name: "reading_feedback_recorded",
        version: 1,
        occurredAt: "2026-08-02T18:00:00.000Z",
        properties: {
          usefulness: 5,
          reaction: "useful",
          comment: "This described my private situation",
        },
      }),
    ).toThrow();
  });

  test("sends only parsed events to the configured sink", async () => {
    const captured: unknown[] = [];
    const sink: AnalyticsSink = {
      capture(event) {
        captured.push(event);
        return Promise.resolve();
      },
    };
    const analytics = createAnalyticsClient(sink);

    await analytics.capture({
      name: "onboarding_field_completed",
      version: 1,
      occurredAt: "2026-08-02T18:00:00.000Z",
      properties: {
        field: "birth_time",
        outcome: "unknown",
        market: "en-global",
      },
    });

    expect(captured).toHaveLength(1);
  });
});
