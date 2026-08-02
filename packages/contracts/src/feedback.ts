import { z } from "zod";

export const feedbackSchema = z.object({
  usefulness: z.number().int().min(1).max(5).optional(),
  reaction: z.enum(["helpful", "not-helpful", "save"]).optional(),
  comment: z.string().trim().min(1).max(2_000).optional(),
});

export const reflectionSchema = z.object({
  content: z.string().trim().min(1).max(10_000),
});
