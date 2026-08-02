import type { BirthInput, ChartFacts } from "@astrogeek/astrology-engine";
import type { StructuredReading } from "@astrogeek/ai-orchestration";

export type ProfileRecord = {
  id: string;
  userId: string;
  input: BirthInput;
  currentFocus?: "relationships" | "career" | "self" | "reflection";
};

export type ChartRecord = {
  id: string;
  userId: string;
  profileId: string;
  inputHash: string;
  factsHash: string;
  facts: ChartFacts;
};

export type ReadingRecord = {
  id: string;
  userId: string;
  chartId: string;
  dailyKey: string;
  status: "pending" | "completed" | "failed" | "redirected";
  content: StructuredReading | null;
  provenance: {
    chartFactsHash: string;
    engineVersion: string;
    knowledgeVersion: string;
    promptVersion: string;
    modelRoute: string;
    safetyResult: unknown;
  } | null;
};

export type FeedbackRecord = {
  id: string;
  userId: string;
  readingId: string;
  usefulness?: number;
  reaction?: "helpful" | "not-helpful" | "save";
  commentCiphertext?: string;
};

export interface ConciergeRepository {
  saveProfile(input: Omit<ProfileRecord, "id">): Promise<ProfileRecord>;
  findProfile(id: string, userId: string): Promise<ProfileRecord | null>;
  createOrGetChart(
    input: Omit<ChartRecord, "id">,
  ): Promise<{ record: ChartRecord; created: boolean }>;
  findChart(id: string, userId: string): Promise<ChartRecord | null>;
  createOrGetDailyReading(input: {
    userId: string;
    chartId: string;
    dailyKey: string;
  }): Promise<{ record: ReadingRecord; created: boolean }>;
  findReading(id: string, userId: string): Promise<ReadingRecord | null>;
  saveFeedback(input: Omit<FeedbackRecord, "id">): Promise<FeedbackRecord>;
}

export class InMemoryConciergeRepository implements ConciergeRepository {
  readonly profiles: ProfileRecord[] = [];
  readonly charts: ChartRecord[] = [];
  readonly readings: ReadingRecord[] = [];
  readonly feedback: FeedbackRecord[] = [];

  constructor(private readonly idSource: () => string = () => crypto.randomUUID()) {}

  saveProfile(input: Omit<ProfileRecord, "id">): Promise<ProfileRecord> {
    const record: ProfileRecord = { id: this.idSource(), ...input };
    this.profiles.push(record);
    return Promise.resolve(record);
  }

  findProfile(id: string, userId: string): Promise<ProfileRecord | null> {
    return Promise.resolve(
      this.profiles.find((profile) => profile.id === id && profile.userId === userId) ?? null,
    );
  }

  createOrGetChart(
    input: Omit<ChartRecord, "id">,
  ): Promise<{ record: ChartRecord; created: boolean }> {
    const existing = this.charts.find(
      (chart) =>
        chart.profileId === input.profileId &&
        chart.inputHash === input.inputHash &&
        chart.facts.engineVersion === input.facts.engineVersion,
    );
    if (existing) return Promise.resolve({ record: existing, created: false });
    const record = { id: this.idSource(), ...input };
    this.charts.push(record);
    return Promise.resolve({ record, created: true });
  }

  findChart(id: string, userId: string): Promise<ChartRecord | null> {
    return Promise.resolve(
      this.charts.find((chart) => chart.id === id && chart.userId === userId) ?? null,
    );
  }

  createOrGetDailyReading(input: {
    userId: string;
    chartId: string;
    dailyKey: string;
  }): Promise<{ record: ReadingRecord; created: boolean }> {
    const existing = this.readings.find(
      (reading) => reading.chartId === input.chartId && reading.dailyKey === input.dailyKey,
    );
    if (existing) return Promise.resolve({ record: existing, created: false });
    const record: ReadingRecord = {
      id: this.idSource(),
      ...input,
      status: "pending",
      content: null,
      provenance: null,
    };
    this.readings.push(record);
    return Promise.resolve({ record, created: true });
  }

  findReading(id: string, userId: string): Promise<ReadingRecord | null> {
    return Promise.resolve(
      this.readings.find((reading) => reading.id === id && reading.userId === userId) ?? null,
    );
  }

  saveFeedback(input: Omit<FeedbackRecord, "id">): Promise<FeedbackRecord> {
    const record = { id: this.idSource(), ...input };
    this.feedback.push(record);
    return Promise.resolve(record);
  }

  seedChart(id: string, userId: string, factsHash: string): void {
    this.charts.push({
      id,
      userId,
      profileId: "seed-profile",
      inputHash: "seed-input",
      factsHash,
      facts: seedFacts(factsHash),
    });
  }

  seedCompletedReading(id: string, chartId: string, userId: string): void {
    this.readings.push({
      id,
      chartId,
      userId,
      dailyKey: "2026-08-02",
      status: "completed",
      content: {
        insight: "A grounded daily insight.",
        evidence: [{ factId: "fact.sun", explanation: "A chart fact." }],
        reflectionQuestion: "What feels useful?",
        uncertainty: [],
        cta: "Save one reflection",
        followUpChips: ["Explain simply", "Show the evidence"],
      },
      provenance: {
        chartFactsHash: "facts-hash",
        engineVersion: "seed-engine",
        knowledgeVersion: "seed-knowledge",
        promptVersion: "seed-prompt",
        modelRoute: "seed-route",
        safetyResult: { status: "passed" },
      },
    });
  }
}

function seedFacts(factsHash: string): ChartFacts {
  return {
    engineVersion: `seed-engine:${factsHash}`,
    zodiac: "tropical",
    houseSystem: "none",
    instantUtc: "1990-01-01T12:00:00.000Z",
    timeConfidence: "low",
    bodies: [],
    angles: [],
    houses: [],
    aspects: [],
  };
}
