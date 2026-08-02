import { boolean, pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";

export const billingEvents = pgTable(
  "billing_events",
  {
    id: uuid("id").primaryKey(),
    provider: text("provider").notNull().default("freemius"),
    environment: text("environment").notNull(),
    externalEventId: text("external_event_id").notNull(),
    eventType: text("event_type").notNull(),
    payloadHash: text("payload_hash").notNull(),
    signatureValid: boolean("signature_valid").notNull(),
    processingState: text("processing_state").notNull(),
    occurredAt: timestamp("occurred_at", { withTimezone: true }).notNull(),
    receivedAt: timestamp("received_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("billing_events_provider_external_idx").on(
      table.provider,
      table.environment,
      table.externalEventId,
    ),
  ],
);
