import {
  signFreemiusPayload,
  verifyFreemiusSignature,
  type BillingEnvironment,
  type BillingEventReceipt,
} from "@astrogeek/billing";
import { problemDetails } from "@astrogeek/contracts";
import { Hono } from "hono";

export function createBillingRehearsalApp(dependencies: {
  billingEnabled: boolean;
  secretKey: string;
  environment?: BillingEnvironment;
  receive: (event: BillingEventReceipt) => Promise<{ created: boolean }>;
}) {
  const app = new Hono();

  app.post("/v1/billing/rehearsal/webhook", async (context) => {
    const rawBody = await context.req.text();
    const signature = context.req.header("x-signature");
    if (!verifyFreemiusSignature(rawBody, signature, dependencies.secretKey)) {
      return context.json(problemDetails("Invalid signature", 401, "invalid_signature"), 401);
    }
    const payload = parseEvent(rawBody);
    if (!payload) {
      return context.json(problemDetails("Invalid event", 400, "invalid_event"), 400);
    }
    const stored = await dependencies.receive({
      provider: "freemius",
      environment: dependencies.environment ?? "sandbox",
      externalEventId: payload.id,
      eventType: payload.type,
      payloadHash: signFreemiusPayload(rawBody, "payload-hash-v1"),
      signatureValid: true,
      occurredAt: new Date(payload.created * 1000).toISOString(),
      rawBody,
    });
    return context.json(
      { status: stored.created ? "accepted" : "duplicate", entitlementGranted: false },
      stored.created ? 202 : 200,
    );
  });

  app.post("/v1/billing/rehearsal/checkout", (context) => {
    if (!dependencies.billingEnabled) {
      return context.json(problemDetails("Billing is disabled", 503, "billing_disabled"), 503);
    }
    return context.json(
      problemDetails("Rehearsal cannot create a charge", 503, "rehearsal_only"),
      503,
    );
  });

  app.get("/v1/billing/rehearsal/return", (context) =>
    context.json({
      status: "return-received",
      entitlementGranted: false,
      message: "Checkout return parameters are display-only and never authorize access.",
    }),
  );

  return app;
}

function parseEvent(rawBody: string): { id: string; type: string; created: number } | null {
  try {
    const parsed = JSON.parse(rawBody) as Record<string, unknown>;
    return typeof parsed.id === "string" &&
      typeof parsed.type === "string" &&
      typeof parsed.created === "number" &&
      Number.isFinite(parsed.created)
      ? { id: parsed.id, type: parsed.type, created: parsed.created }
      : null;
  } catch {
    return null;
  }
}
