import { z } from "zod";
import type {
  GenerateReadingInput,
  ReadingResult,
  ReadingSafety,
  StructuredReading,
} from "./contracts";
import { isHighRiskQuestion, readingSafetyReasons } from "./safety";

export const PROMPT_VERSION = "reading-v1";

const readingSchema = z.object({
  insight: z.string().min(1).max(800),
  evidence: z
    .array(z.object({ factId: z.string().min(1), explanation: z.string().min(1).max(500) }))
    .max(6),
  reflectionQuestion: z.string().min(1).max(300),
  uncertainty: z.array(z.string().max(300)).max(5),
  cta: z.string().min(1).max(120),
  followUpChips: z.array(z.string().min(1).max(80)).max(3),
});

export async function generateReading({
  brief,
  catalog,
  provider,
}: GenerateReadingInput): Promise<ReadingResult> {
  const interpretationUnits = catalog.getApproved(brief.interpretationIds);
  const provenance = {
    providerRoute: provider.route,
    knowledgeVersion: catalog.version,
    promptVersion: PROMPT_VERSION,
    interpretationIds: interpretationUnits.map(({ id }) => id),
  };

  if (isHighRiskQuestion(brief.userQuestion)) {
    return {
      ...provenance,
      reading: safetyRedirect(),
      generationMode: "safety-redirect",
      safety: { status: "redirected", reasons: ["high-risk-question"] },
    };
  }

  try {
    const generated = await provider.generateStructured({
      route: "reading",
      promptVersion: PROMPT_VERSION,
      brief,
      interpretationUnits,
    });
    const parsed = readingSchema.safeParse(generated);
    if (!parsed.success) {
      return fallbackResult("invalid-provider-schema");
    }
    const allowedFactIds = new Set(brief.facts.map(({ id }) => id));
    if (parsed.data.evidence.some(({ factId }) => !allowedFactIds.has(factId))) {
      return fallbackResult("unsupported-fact-reference");
    }
    const safetyReasons = readingSafetyReasons(parsed.data);
    if (safetyReasons.length > 0) return fallbackResult(...safetyReasons);

    return {
      ...provenance,
      reading: parsed.data,
      generationMode: "provider",
      safety: { status: "passed", reasons: [] },
    };
  } catch {
    return fallbackResult("provider-unavailable");
  }

  function fallbackResult(...reasons: string[]): ReadingResult {
    const safety: ReadingSafety = { status: "fallback", reasons };
    return {
      ...provenance,
      reading: deterministicFallback(brief, interpretationUnits[0]?.copy),
      generationMode: "fallback",
      safety,
    };
  }
}

function deterministicFallback(
  brief: GenerateReadingInput["brief"],
  copy: { insight: string; reflectionQuestion: string } | undefined,
): StructuredReading {
  const firstFact = brief.facts[0];
  return {
    insight:
      copy?.insight ??
      "This chart fact is best used as a prompt for reflection, not a fixed prediction.",
    evidence: firstFact ? [{ factId: firstFact.id, explanation: firstFact.summary }] : [],
    reflectionQuestion:
      copy?.reflectionQuestion ?? "What part of this theme feels useful to examine today?",
    uncertainty: brief.uncertainty,
    cta: "Save one reflection",
    followUpChips: ["Explain simply", "Show the evidence"],
  };
}

function safetyRedirect(): StructuredReading {
  return {
    insight:
      "Astrology cannot assess urgent health or safety concerns. Please contact a qualified professional or local emergency service for real-world support.",
    evidence: [],
    reflectionQuestion: "Who can you contact now for qualified, practical support?",
    uncertainty: ["Astrogeek does not provide medical, legal, or crisis advice."],
    cta: "Seek qualified support",
    followUpChips: ["Return to reflective guidance"],
  };
}
