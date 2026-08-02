import { z } from "zod";

const IdSchema = z.string().min(3).max(128);
const MarketSchema = z
  .string()
  .regex(/^[a-z]{2}(?:-[a-z0-9]+)*$/)
  .max(32);

function eventSchema<Name extends string, Properties extends z.ZodType>(
  name: Name,
  properties: Properties,
) {
  return z
    .object({
      name: z.literal(name),
      version: z.literal(1),
      occurredAt: z.string().datetime(),
      actorId: IdSchema.optional(),
      sessionId: IdSchema.optional(),
      cohortId: IdSchema.optional(),
      experimentId: IdSchema.optional(),
      properties,
    })
    .strict();
}

const OnboardingStartedEventSchema = eventSchema(
  "onboarding_started",
  z
    .object({
      entryPoint: z.enum(["landing", "invite", "magic_link"]),
      market: MarketSchema,
      variant: IdSchema.optional(),
    })
    .strict(),
);

const OnboardingFieldCompletedEventSchema = eventSchema(
  "onboarding_field_completed",
  z
    .object({
      field: z.enum(["birth_date", "birth_place", "birth_time", "focus"]),
      outcome: z.enum(["completed", "approximate", "unknown", "skipped"]),
      market: MarketSchema,
    })
    .strict(),
);

const ChartCalculatedEventSchema = eventSchema(
  "chart_calculated",
  z
    .object({
      engineVersion: IdSchema,
      market: MarketSchema.optional(),
      status: z.enum(["success", "failed"]),
      durationMs: z.number().int().nonnegative(),
      birthTimePrecision: z.enum(["exact", "approximate", "unknown"]),
      houseFallback: z.enum(["none", "whole_sign", "omitted"]),
    })
    .strict(),
);

const ReadingGenerationCompletedEventSchema = eventSchema(
  "reading_generation_completed",
  z
    .object({
      readingType: z.enum(["onboarding", "daily", "follow_up"]),
      featureVersion: IdSchema,
      modelRoute: z.enum(["deterministic", "fake", "small", "standard"]),
      status: z.enum(["success", "fallback", "redirect", "failed"]),
      durationMs: z.number().int().nonnegative(),
      costMicrousd: z.number().int().nonnegative().optional(),
      repairCount: z.number().int().nonnegative().max(3),
    })
    .strict(),
);

const ReadingViewedEventSchema = eventSchema(
  "reading_viewed",
  z
    .object({
      readingType: z.enum(["onboarding", "daily", "follow_up"]),
      featureVersion: IdSchema,
      status: z.enum(["ready", "pending", "failed"]),
      market: MarketSchema.optional(),
    })
    .strict(),
);

const FollowUpSelectedEventSchema = eventSchema(
  "follow_up_selected",
  z
    .object({
      chip: z.enum(["show_evidence", "reflection_prompt", "today_focus"]),
      featureVersion: IdSchema,
    })
    .strict(),
);

const ReadingFeedbackRecordedEventSchema = eventSchema(
  "reading_feedback_recorded",
  z
    .object({
      usefulness: z.number().int().min(1).max(5),
      reaction: z.enum(["useful", "not_useful", "generic", "fact_error"]),
    })
    .strict(),
);

const EmailDeliveryCompletedEventSchema = eventSchema(
  "email_delivery_completed",
  z
    .object({
      template: z.enum(["magic_link", "reading_ready", "weekly_digest"]),
      provider: z.enum(["file", "smtp"]),
      status: z.enum(["sent", "deduplicated", "failed"]),
      durationMs: z.number().int().nonnegative(),
    })
    .strict(),
);

const BillingRehearsalCompletedEventSchema = eventSchema(
  "billing_rehearsal_completed",
  z
    .object({
      provider: z.literal("freemius"),
      environment: z.literal("sandbox"),
      status: z.enum(["accepted", "rejected", "duplicate"]),
      signatureValid: z.boolean(),
    })
    .strict(),
);

export const AnalyticsEventSchema = z.discriminatedUnion("name", [
  OnboardingStartedEventSchema,
  OnboardingFieldCompletedEventSchema,
  ChartCalculatedEventSchema,
  ReadingGenerationCompletedEventSchema,
  ReadingViewedEventSchema,
  FollowUpSelectedEventSchema,
  ReadingFeedbackRecordedEventSchema,
  EmailDeliveryCompletedEventSchema,
  BillingRehearsalCompletedEventSchema,
]);

export type AnalyticsEvent = z.infer<typeof AnalyticsEventSchema>;
export type AnalyticsEventInput = z.input<typeof AnalyticsEventSchema>;

export function parseAnalyticsEvent(input: unknown): AnalyticsEvent {
  return AnalyticsEventSchema.parse(input);
}

export type AnalyticsSink = {
  capture(event: AnalyticsEvent): Promise<void>;
};

export function createAnalyticsClient(sink: AnalyticsSink) {
  return {
    async capture(input: AnalyticsEventInput): Promise<void> {
      await sink.capture(parseAnalyticsEvent(input));
    },
  };
}
