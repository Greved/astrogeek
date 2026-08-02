import type { InterpretationUnit, KnowledgeCatalog } from "@astrogeek/interpretation-knowledge";

export type ChartFactRef = {
  id: string;
  kind: string;
  summary: string;
};

export type ReadingBrief = {
  facts: ChartFactRef[];
  interpretationIds: string[];
  currentFocus?: "relationships" | "career" | "self" | "reflection";
  relevantMemory?: Array<{ id: string; summary: string }>;
  locale: "en";
  readingType: "onboarding" | "daily" | "weekly" | "deep-dive";
  uncertainty: string[];
  prohibitedTopics: string[];
  userQuestion?: string;
};

export type StructuredReading = {
  insight: string;
  evidence: Array<{ factId: string; explanation: string }>;
  reflectionQuestion: string;
  uncertainty: string[];
  cta: string;
  followUpChips: string[];
};

export type StructuredGenerationRequest = {
  route: "reading";
  promptVersion: string;
  brief: ReadingBrief;
  interpretationUnits: InterpretationUnit[];
};

export type ProviderHealth = {
  available: boolean;
  route: string;
};

export interface AiProvider {
  readonly route: string;
  generateStructured(request: StructuredGenerationRequest): Promise<unknown>;
  health(): Promise<ProviderHealth>;
}

export type ReadingSafety = {
  status: "passed" | "fallback" | "redirected";
  reasons: string[];
};

export type ReadingResult = {
  reading: StructuredReading;
  generationMode: "provider" | "fallback" | "safety-redirect";
  providerRoute: string;
  knowledgeVersion: string;
  promptVersion: string;
  interpretationIds: string[];
  safety: ReadingSafety;
};

export type GenerateReadingInput = {
  brief: ReadingBrief;
  catalog: KnowledgeCatalog;
  provider: AiProvider;
};
