import { followUpSchema, problemDetails } from "@astrogeek/contracts";
import type { Context } from "hono";
import { Hono } from "hono";
import type { ConciergeRepository, ReadingRecord } from "../concierge-repository";

type ReadingsDependencies = {
  repository: ConciergeRepository;
  authenticate: (context: Context) => Promise<string | null>;
  today: () => string;
  enqueue: (readingId: string) => Promise<void>;
};

export function createReadingsApp({
  repository,
  authenticate,
  today,
  enqueue,
}: ReadingsDependencies) {
  const app = new Hono();

  app.post("/v1/charts/:chartId/readings/daily", async (context) => {
    const userId = await authenticate(context);
    if (!userId)
      return context.json(problemDetails("Authentication required", 401, "invalid_session"), 401);
    const chart = await repository.findChart(context.req.param("chartId"), userId);
    if (!chart) return context.json(problemDetails("Chart not found", 404, "not_found"), 404);
    const result = await repository.createOrGetDailyReading({
      userId,
      chartId: chart.id,
      dailyKey: today(),
    });
    if (result.created) await enqueue(result.record.id);
    return result.created
      ? context.json(readingResource(result.record), 202)
      : context.json(readingResource(result.record), 200);
  });

  app.get("/v1/readings/:readingId", async (context) => {
    const userId = await authenticate(context);
    if (!userId)
      return context.json(problemDetails("Authentication required", 401, "invalid_session"), 401);
    const reading = await repository.findReading(context.req.param("readingId"), userId);
    if (!reading) return context.json(problemDetails("Reading not found", 404, "not_found"), 404);
    return context.json(readingResource(reading));
  });

  app.post("/v1/readings/:readingId/follow-up", async (context) => {
    const userId = await authenticate(context);
    if (!userId)
      return context.json(problemDetails("Authentication required", 401, "invalid_session"), 401);
    const input = followUpSchema.safeParse(await context.req.json().catch(() => null));
    if (!input.success)
      return context.json(problemDetails("Invalid follow-up", 400, "invalid_request"), 400);
    const reading = await repository.findReading(context.req.param("readingId"), userId);
    if (!reading) return context.json(problemDetails("Reading not found", 404, "not_found"), 404);
    return context.json({
      readingId: reading.id,
      chip: input.data.chip,
      evidence: input.data.chip === "show-evidence" ? (reading.content?.evidence ?? []) : [],
      reflectionQuestion:
        input.data.chip === "reflection-prompt" ? reading.content?.reflectionQuestion : undefined,
    });
  });

  return app;
}

function readingResource(reading: ReadingRecord) {
  return {
    id: reading.id,
    chartId: reading.chartId,
    dailyKey: reading.dailyKey,
    status: reading.status,
    content: reading.content,
    provenance: reading.provenance,
  };
}
