import { describe, expect, test } from "bun:test";
import { signFreemiusPayload } from "@astrogeek/billing";
import { createBillingRehearsalApp } from "../src/routes/billing-rehearsal";

const rawFixture = '{"id":"evt_sandbox_001","type":"payment.succeeded","created":1785686400}\n';

describe("non-charging billing rehearsal API", () => {
  test("durably accepts one valid raw fixture and deduplicates its replay", async () => {
    const received: string[] = [];
    const app = createBillingRehearsalApp({
      billingEnabled: false,
      secretKey: "synthetic-secret",
      receive: (event) => {
        const created = !received.includes(event.externalEventId);
        if (created) received.push(event.externalEventId);
        return Promise.resolve({ created });
      },
    });
    const signature = signFreemiusPayload(rawFixture, "synthetic-secret");

    const first = await app.request("/v1/billing/rehearsal/webhook", {
      method: "POST",
      headers: { "x-signature": signature },
      body: rawFixture,
    });
    const replay = await app.request("/v1/billing/rehearsal/webhook", {
      method: "POST",
      headers: { "x-signature": signature },
      body: rawFixture,
    });

    expect(first.status).toBe(202);
    expect(replay.status).toBe(200);
    expect(received).toEqual(["evt_sandbox_001"]);
  });

  test("rejects invalid signatures and never treats redirects as authorization", async () => {
    let receipts = 0;
    const app = createBillingRehearsalApp({
      billingEnabled: false,
      secretKey: "synthetic-secret",
      receive: () => {
        receipts += 1;
        return Promise.resolve({ created: true });
      },
    });

    expect(
      (
        await app.request("/v1/billing/rehearsal/webhook", {
          method: "POST",
          headers: { "x-signature": "invalid" },
          body: rawFixture,
        })
      ).status,
    ).toBe(401);
    expect(
      (await app.request("/v1/billing/rehearsal/return?checkout_status=success&entitlement=plus"))
        .status,
    ).toBe(200);
    expect((await app.request("/v1/billing/rehearsal/checkout", { method: "POST" })).status).toBe(
      503,
    );
    expect(receipts).toBe(0);
  });

  test("durably observes unknown signed event types without granting access", async () => {
    const observed: string[] = [];
    const app = createBillingRehearsalApp({
      billingEnabled: false,
      secretKey: "synthetic-secret",
      receive: (event) => {
        observed.push(event.eventType);
        return Promise.resolve({ created: true });
      },
    });
    const rawBody = '{"id":"evt_sandbox_002","type":"future.event","created":1785686460}\n';
    const response = await app.request("/v1/billing/rehearsal/webhook", {
      method: "POST",
      headers: { "x-signature": signFreemiusPayload(rawBody, "synthetic-secret") },
      body: rawBody,
    });

    expect(response.status).toBe(202);
    expect(await response.json()).toMatchObject({ entitlementGranted: false });
    expect(observed).toEqual(["future.event"]);
  });
});
