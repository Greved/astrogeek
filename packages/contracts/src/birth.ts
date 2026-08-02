import { z } from "zod";

export const birthInputSchema = z
  .object({
    localDate: z.iso.date(),
    localTime: z
      .string()
      .regex(/^([01]\d|2[0-3]):[0-5]\d$/)
      .optional(),
    timeAccuracy: z.enum(["exact", "approximate", "unknown"]),
    latitude: z.number().min(-90).max(90),
    longitude: z.number().min(-180).max(180),
    timeZone: z.string().min(1).max(100),
  })
  .superRefine((input, context) => {
    if (input.timeAccuracy !== "unknown" && !input.localTime) {
      context.addIssue({
        code: "custom",
        path: ["localTime"],
        message: "A local time is required when time accuracy is known",
      });
    }
  });

export const createBirthProfileSchema = z.object({
  confirmed: z.literal(true),
  birth: birthInputSchema,
  currentFocus: z.enum(["relationships", "career", "self", "reflection"]).optional(),
});

export type BirthInputContract = z.infer<typeof birthInputSchema>;
export type CreateBirthProfile = z.infer<typeof createBirthProfileSchema>;
