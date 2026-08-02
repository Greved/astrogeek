import { feedbackSchema, problemDetails, reflectionSchema } from "@astrogeek/contracts";
import type { Context } from "hono";
import { Hono } from "hono";
import type { ConciergeRepository } from "../concierge-repository";

type FeedbackDependencies = {
  repository: ConciergeRepository;
  authenticate: (context: Context) => Promise<string | null>;
  encryptSensitive: (text: string) => string;
};

export function createFeedbackApp({
  repository,
  authenticate,
  encryptSensitive,
}: FeedbackDependencies) {
  const app = new Hono();

  app.post("/v1/readings/:readingId/feedback", async (context) => {
    const userId = await authenticate(context);
    if (!userId)
      return context.json(problemDetails("Authentication required", 401, "invalid_session"), 401);
    const reading = await repository.findReading(context.req.param("readingId"), userId);
    if (!reading) return context.json(problemDetails("Reading not found", 404, "not_found"), 404);
    const input = feedbackSchema.safeParse(await context.req.json().catch(() => null));
    if (!input.success)
      return context.json(problemDetails("Invalid feedback", 400, "invalid_request"), 400);
    const saved = await repository.saveFeedback({
      userId,
      readingId: reading.id,
      ...(input.data.usefulness ? { usefulness: input.data.usefulness } : {}),
      ...(input.data.reaction ? { reaction: input.data.reaction } : {}),
      ...(input.data.comment ? { commentCiphertext: encryptSensitive(input.data.comment) } : {}),
    });
    return context.json({ id: saved.id, status: "recorded" }, 201);
  });

  app.post("/v1/readings/:readingId/reflections", async (context) => {
    const userId = await authenticate(context);
    if (!userId)
      return context.json(problemDetails("Authentication required", 401, "invalid_session"), 401);
    const reading = await repository.findReading(context.req.param("readingId"), userId);
    if (!reading) return context.json(problemDetails("Reading not found", 404, "not_found"), 404);
    const input = reflectionSchema.safeParse(await context.req.json().catch(() => null));
    if (!input.success)
      return context.json(problemDetails("Invalid reflection", 400, "invalid_request"), 400);
    return context.json(
      { id: crypto.randomUUID(), contentCiphertext: encryptSensitive(input.data.content) },
      201,
    );
  });

  return app;
}
