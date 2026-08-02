import type { BillingEventInbox } from "@astrogeek/billing";

type SqlClient = {
  query<T extends Record<string, unknown>>(
    query: string,
    parameters?: unknown[],
  ): Promise<{ rows: T[] }>;
};

export function createPostgresBillingEventInbox(
  database: SqlClient,
  idSource: () => string = () => crypto.randomUUID(),
): BillingEventInbox {
  return {
    async receive(event) {
      const result = await database.query<{ id: string }>(
        `
          insert into billing_events (
            id, provider, environment, external_event_id, event_type,
            payload_hash, signature_valid, processing_state, occurred_at
          ) values ($1, $2, $3, $4, $5, $6, true, 'received', $7)
          on conflict (provider, environment, external_event_id) do nothing
          returning id
        `,
        [
          idSource(),
          event.provider,
          event.environment,
          event.externalEventId,
          event.eventType,
          event.payloadHash,
          event.occurredAt,
        ],
      );
      return { created: result.rows.length === 1 };
    },
  };
}
