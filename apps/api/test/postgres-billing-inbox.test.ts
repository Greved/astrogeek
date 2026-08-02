import { afterEach, describe, expect, test } from "bun:test";
import { PGlite } from "@electric-sql/pglite";
import type { BillingEventReceipt } from "@astrogeek/billing";
import { resolve } from "node:path";
import { createPostgresBillingEventInbox } from "../src/postgres-billing-inbox";

let database: PGlite | undefined;

afterEach(async () => {
  await database?.close();
  database = undefined;
});

describe("PostgreSQL billing event inbox", () => {
  test("stores one append-only receipt without retaining the raw payload", async () => {
    database = new PGlite();
    await database.exec(
      await Bun.file(
        resolve(import.meta.dir, "../../../packages/database/migrations/0000_phase1.sql"),
      ).text(),
    );
    const inbox = createPostgresBillingEventInbox(
      {
        query<T extends Record<string, unknown>>(query: string, parameters: unknown[] = []) {
          return database!.query<T>(query, parameters);
        },
      },
      () => "00000000-0000-4000-8000-000000000001",
    );
    const event: BillingEventReceipt = {
      provider: "freemius",
      environment: "sandbox",
      externalEventId: "evt_sandbox_001",
      eventType: "payment.succeeded",
      payloadHash: "payload-hash",
      signatureValid: true,
      occurredAt: "2026-08-02T12:00:00.000Z",
      rawBody: '{"private":"must-not-persist"}',
    };

    expect(await inbox.receive(event)).toEqual({ created: true });
    expect(await inbox.receive(event)).toEqual({ created: false });
    const stored = await database.query<Record<string, unknown>>("select * from billing_events");

    expect(stored.rows).toHaveLength(1);
    expect(JSON.stringify(stored.rows)).toContain("payload-hash");
    expect(JSON.stringify(stored.rows)).not.toContain("must-not-persist");
  });
});
