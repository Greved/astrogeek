import {
  generateReading,
  type AiProvider,
  type StructuredReading,
} from "@astrogeek/ai-orchestration";
import { calculateDailyTransits, type ChartFacts } from "@astrogeek/astrology-engine";
import type { KnowledgeCatalog } from "@astrogeek/interpretation-knowledge";

export type GenerateReadingJobInput = {
  readingId: string;
  chart: ChartFacts;
  chartFactsHash: string;
  dailyKey: string;
  instant: string;
  userQuestion?: string;
};

export type GeneratedReadingRecord = {
  id: string;
  status: "completed" | "redirected";
  dailyKey: string;
  content: StructuredReading;
  provenance: {
    chartFactsHash: string;
    engineVersion: string;
    knowledgeVersion: string;
    promptVersion: string;
    modelRoute: string;
    safetyResult: { status: string; reasons: string[] };
  };
};

export interface ReadingJobRepository {
  find(readingId: string): Promise<GeneratedReadingRecord | null>;
  complete(record: GeneratedReadingRecord): Promise<void>;
}

export function createGenerateReadingJob(dependencies: {
  repository: ReadingJobRepository;
  catalog: KnowledgeCatalog;
  provider: AiProvider;
}) {
  return async (input: GenerateReadingJobInput): Promise<GeneratedReadingRecord> => {
    const existing = await dependencies.repository.find(input.readingId);
    if (existing) return existing;

    const transits = calculateDailyTransits(input.chart, new Date(input.instant));
    const selected = transits.selected;
    const sun = input.chart.bodies.find(({ body }) => body === "sun");
    const fact = selected
      ? {
          id: `transit.${selected.transitBody}.${selected.type}.${selected.natalBody}`,
          kind: "transit-aspect",
          summary: `${selected.transitBody} ${selected.type} natal ${selected.natalBody} with ${selected.orb}° orb`,
        }
      : {
          id: "natal.sun",
          kind: "natal-placement",
          summary: sun
            ? `Natal Sun at ${sun.degreeInSign}° ${sun.sign}`
            : "Natal Sun fact unavailable",
        };
    const generated = await generateReading({
      catalog: dependencies.catalog,
      provider: dependencies.provider,
      brief: {
        facts: [fact],
        interpretationIds: [selected ? "transit.major-aspect.general.v1" : "natal.sun.general.v1"],
        locale: "en",
        readingType: "daily",
        uncertainty:
          input.chart.timeConfidence === "low"
            ? ["Birth time is unknown; houses and angles are omitted."]
            : [],
        prohibitedTopics: ["medical diagnosis", "legal advice", "concrete event prediction"],
        ...(input.userQuestion ? { userQuestion: input.userQuestion } : {}),
      },
    });
    const record: GeneratedReadingRecord = {
      id: input.readingId,
      status: generated.generationMode === "safety-redirect" ? "redirected" : "completed",
      dailyKey: input.dailyKey,
      content: generated.reading,
      provenance: {
        chartFactsHash: input.chartFactsHash,
        engineVersion: input.chart.engineVersion,
        knowledgeVersion: generated.knowledgeVersion,
        promptVersion: generated.promptVersion,
        modelRoute: generated.providerRoute,
        safetyResult: generated.safety,
      },
    };
    await dependencies.repository.complete(record);
    return record;
  };
}
