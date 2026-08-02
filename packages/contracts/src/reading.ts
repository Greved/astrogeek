import type { StructuredReading } from "@astrogeek/ai-orchestration";
import { z } from "zod";

export const followUpSchema = z.object({
  chip: z.enum(["explain-simply", "show-evidence", "reflection-prompt"]),
});

export type ReadingStatus = "pending" | "completed" | "failed" | "redirected";

export type ReadingResource = {
  id: string;
  chartId: string;
  dailyKey: string;
  status: ReadingStatus;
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
