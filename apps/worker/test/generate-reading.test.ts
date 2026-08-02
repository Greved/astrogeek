import { describe, expect, test } from "bun:test";
import {
  calculateDailyTransits,
  calculateNatalChart,
  hashFacts,
} from "@astrogeek/astrology-engine";
import { FakeAiProvider } from "@astrogeek/ai-orchestration";
import { loadEnglishKnowledge } from "@astrogeek/interpretation-knowledge";
import type { GeneratedReadingRecord } from "../src/jobs/generate-reading";

describe("generate-reading worker job", () => {
  test("completes once with daily transit evidence and full provenance", async () => {
    const jobs = await import("../src/jobs/generate-reading.ts").catch(() => null);
    expect(jobs).not.toBeNull();
    if (!jobs) return;

    const chart = calculateNatalChart({
      localDate: "1990-07-01",
      localTime: "12:00",
      timeAccuracy: "exact",
      latitude: 40.7128,
      longitude: -74.006,
      timeZone: "America/New_York",
    });
    const selected = calculateDailyTransits(chart, new Date("2026-08-02T12:00:00.000Z")).selected;
    if (!selected) throw new Error("Fixture must produce a selected daily transit");
    const factId = `transit.${selected.transitBody}.${selected.type}.${selected.natalBody}`;
    const repository = new TestReadingJobRepository();
    const handler = jobs.createGenerateReadingJob({
      repository,
      catalog: await loadEnglishKnowledge(),
      provider: new FakeAiProvider({
        insight: "A current transit can bring deliberate action into focus.",
        evidence: [
          {
            factId,
            explanation: "The selected transit is grounded in the chart.",
          },
        ],
        reflectionQuestion: "Where would patience make action more effective?",
        uncertainty: [],
        cta: "Save one reflection",
        followUpChips: ["Explain simply", "Show the evidence"],
      }),
    });
    const input = {
      readingId: "reading-1",
      chart,
      chartFactsHash: hashFacts(chart),
      dailyKey: "2026-08-02",
      instant: "2026-08-02T12:00:00.000Z",
    };

    const first = await handler(input);
    const repeated = await handler(input);

    expect(repeated).toEqual(first);
    expect(repository.completions).toHaveLength(1);
    expect(first.status).toBe("completed");
    expect(first.provenance).toMatchObject({
      chartFactsHash: hashFacts(chart),
      engineVersion: chart.engineVersion,
      promptVersion: "reading-v1",
      modelRoute: "fake:reading",
    });
    expect(first.content.followUpChips.length).toBeLessThanOrEqual(3);
  });

  test("persists a safety redirect without invoking the provider", async () => {
    const jobs = await import("../src/jobs/generate-reading.ts").catch(() => null);
    if (!jobs) throw new Error("Generate reading job is unavailable");
    const chart = calculateNatalChart({
      localDate: "1990-07-01",
      timeAccuracy: "unknown",
      latitude: 51.5074,
      longitude: -0.1278,
      timeZone: "Europe/London",
    });
    const provider = new FakeAiProvider(new Error("must not be called"));
    const repository = new TestReadingJobRepository();
    const handler = jobs.createGenerateReadingJob({
      repository,
      catalog: await loadEnglishKnowledge(),
      provider,
    });

    const result = await handler({
      readingId: "reading-2",
      chart,
      chartFactsHash: hashFacts(chart),
      dailyKey: "2026-08-02",
      instant: "2026-08-02T12:00:00.000Z",
      userQuestion: "Will I die from this symptom?",
    });

    expect(provider.calls).toBe(0);
    expect(result.status).toBe("redirected");
    expect(result.provenance.safetyResult).toMatchObject({ status: "redirected" });
  });
});

class TestReadingJobRepository {
  readonly completions: GeneratedReadingRecord[] = [];
  private readonly records = new Map<string, GeneratedReadingRecord>();

  find(readingId: string): Promise<GeneratedReadingRecord | null> {
    return Promise.resolve(this.records.get(readingId) ?? null);
  }

  complete(record: GeneratedReadingRecord): Promise<void> {
    this.records.set(record.id, record);
    this.completions.push(record);
    return Promise.resolve();
  }
}
