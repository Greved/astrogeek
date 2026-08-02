# 13 — Freemius billing integration and launch gates

Status: Freemius selected for web subscription payments, conditional on onboarding/product approval and completed validation.  
Scope: web/PWA subscriptions and eligible one-off digital purchases.  
Out of scope: using Freemius to bypass Apple/Google in-app-purchase rules.

## Decision

Use Freemius as Astrogeek’s Merchant of Record for web billing. Freemius owns the buyer transaction, applicable indirect-tax calculation/collection/remittance within its service, invoice generation, payment processing, subscription collection, and documented dunning. Astrogeek owns product access, fulfillment, privacy, safety, support, refund decisions within applicable terms, accounting for payouts, and all non-transaction legal duties.

This choice is appropriate for a bootstrapped founder because Freemius currently advertises no fixed monthly/setup fee and charges a revenue share when sales occur. Its public SaaS/software rate is 4.7% per successful transaction plus gateway costs. Reconfirm the signed terms, fees, reserves, payout timing, and processor costs during onboarding.

## Hard approval gate

Do not assume approval merely because Freemius supports SaaS and AI software. Its [Allowed & Prohibited Products policy](https://freemius.com/help/documentation/selling-with-freemius/allowed-prohibited-products/) restricts illegal, deceptive, risky, certain age-restricted, health-advice, and high-chargeback products and incorporates processor/card-network restrictions.

Before accepting money, obtain written Freemius confirmation for the exact product:

> Astrogeek is an adult-only self-serve astrology and journaling software product for entertainment, education, and personal reflection. It uses deterministic chart calculation and safety-constrained AI explanations. It does not sell human consultations, psychic calls, medical/mental-health/legal/financial advice, guaranteed predictions, gambling, or explicit content.

Provide working product access, pricing, refund policy, terms/privacy policy, AI disclosure, prohibited-claims policy, support contact, and representative reading examples. Save the response and reviewed policy version in the paid-launch evidence folder.

## Dashboard product model

Recommended initial model:

- one Freemius SaaS product: `Astrogeek`;
- one paid plan: `Plus`;
- one monthly pricing under Plus;
- one annual pricing under the same Plus plan;
- optional separate one-off pricing/product only after report fulfillment and refund semantics are approved;
- no paid preorder or paid waitlist;
- no default trial until renewal messaging and conversion behavior are tested;
- currencies initially limited to the Freemius-supported currencies actually configured and verified.

Keep every dashboard identifier distinct:

```text
FREEMIUS_PRODUCT_ID
FREEMIUS_PLUS_PLAN_ID
FREEMIUS_PLUS_MONTHLY_PRICING_ID
FREEMIUS_PLUS_ANNUAL_PRICING_ID
FREEMIUS_PUBLIC_KEY
FREEMIUS_SECRET_KEY
FREEMIUS_ENVIRONMENT=sandbox|live
```

Names are Astrogeek configuration conventions; confirm SDK/API naming when implementing. Never expose `FREEMIUS_SECRET_KEY` to web/mobile clients, commit it, or use display prices in place of IDs. Separate sandbox/live values in the runtime secret store.

## Checkout flow

1. Signed-in user selects monthly or annual Plus.
2. Web calls Astrogeek API with selected internal offer ID and idempotency key.
3. API maps the offer to configured Freemius plan/pricing IDs and creates/returns a hosted checkout link or safe checkout settings.
4. User pays on Freemius checkout.
5. Freemius redirects to an HTTPS Astrogeek result page for UX only.
6. A signed Freemius webhook arrives at the API.
7. API verifies the raw body signature, stores/deduplicates the external event, and enqueues processing.
8. Worker normalizes the event and updates subscription plus entitlement projections transactionally.
9. Client refreshes `/me/entitlements`; it never trusts query-string checkout status.
10. Scheduled reconciliation checks Freemius API state and repairs missed/out-of-order events.

Use the [Freemius SaaS integration guide](https://freemius.com/help/documentation/saas/saas-integration/) and SDK only behind the Astrogeek billing module; do not let provider entities leak into feature authorization.

## Webhook security and processing

Freemius documents an `x-signature` header containing an HMAC-SHA256 signature over the exact raw request body using the product secret key. Implement:

- raw-body capture before JSON parsing;
- required signature/header format checks;
- HMAC-SHA256 and timing-safe comparison;
- generic success response only after durable receipt, following current Freemius retry expectations;
- no secret/event body in logs;
- external event/resource deduplication;
- tolerance for new unknown event types;
- asynchronous processing with bounded retry/dead-letter state;
- periodic API reconciliation;
- alerting for invalid signatures, repeated failures, lag, and subscription/entitlement mismatch.

Normalize at minimum:

- successful initial payment;
- renewal/license extension;
- plan/pricing change;
- cancellation scheduled versus immediate expiration;
- expiration/shortening/deletion;
- full/partial refund;
- payment dispute opened/won/lost;
- trial start/expiration if trials are later enabled.

Consult the current [Freemius event and webhook documentation](https://freemius.com/help/documentation/saas/events-webhooks/) for exact event names/payloads at implementation time.

## Entitlement rules

Freemius events are evidence, not direct feature flags.

```ts
type EntitlementSource = "freemius" | "apple" | "google" | "support-grant";

type Entitlement = {
  userId: string;
  source: EntitlementSource;
  sourceRef: string;
  product: "plus" | "yearly-report" | "compatibility-report";
  startsAt: string;
  endsAt: string | null;
  state: "pending" | "active" | "grace" | "revoked" | "expired";
  updatedFromEventId: string;
};
```

Rules:

- cancellation normally stops renewal but preserves access through the paid-through date;
- refund/chargeback behavior follows the normalized effective date and documented policy;
- duplicate/out-of-order events cannot shorten a newer valid entitlement;
- overlapping Freemius/App Store/Play entitlements grant the union of valid access without double-counting usage;
- support grants require actor, reason, and expiry;
- AI allowance is maintained in Astrogeek’s append-only usage ledger, not a Freemius license counter;
- `BILLING_ENABLED=false` disables new checkout creation but keeps webhooks, reconciliation, portal access, and valid entitlements operating.

## Customer self-service

Expose a Billing page that shows:

- current plan and source (`Freemius`, `Apple`, or `Google`);
- price/currency, next renewal or access-end date;
- AI/report allowance and reset rule;
- button to open the authenticated Freemius Customer Portal for invoices, billing information, payment method, plan changes, and cancellation;
- direct cancellation guidance without retention mazes;
- refund/support route;
- distinction between cancel subscription, delete account, and delete personal data.

Freemius’s portal reduces implementation work, but Astrogeek remains responsible for ensuring the user can find and understand cancellation.

## Refund policy

Astrogeek combines recurring software access with consumptive AI generation. Configure a clear Freemius SaaS refund policy that:

- honors mandatory consumer rights;
- provides a fair initial period suitable for an early product;
- explains treatment of AI usage/consumed report value without hiding material terms;
- avoids “no refund” wording where local law overrides it;
- states the effect on subscription and entitlements;
- is identical in pricing page, checkout, customer portal, terms, and support scripts.

Freemius currently provides consumptive-usage refund wording and recommends shorter/unused-credit-aware policies for AI SaaS. A practical starting hypothesis is a 7-14 day first-cycle satisfaction/defect policy with reasonable consumed-usage limits, subject to legal review and the exact Freemius options—not an automatic final rule.

## Regional payment constraints

As of the planning review, Freemius documents cards, PayPal, and iDEAL, and currencies USD, EUR, GBP, CAD, AUD, ILS, and PLN. It does not publicly list:

- Mexico: MXN or OXXO;
- Brazil: BRL or Pix;
- India: INR or UPI.

Consequences:

- global English launch uses Freemius in supported currencies/methods;
- Mexico Spanish beta measures checkout start/completion and currency objections explicitly;
- Brazil and India remain product-plus-payment localization projects, not translation launches;
- do not add a second web subscription provider during MVP solely for theoretical coverage;
- if retained users show significant payment failure, create a documented billing decision comparing Freemius capabilities, native stores, and an additional/alternative provider;
- Russia is also explicitly unsupported by Freemius’s current country policy, reinforcing Astrogeek’s exclusion.

## Native mobile boundary

Freemius’s documentation presents hosted checkout approaches for apps, including iOS. Astrogeek must independently follow the current Apple App Store and Google Play billing rules in each storefront/region. Default design:

- Freemius for web/PWA subscriptions;
- Apple StoreKit for iOS digital subscriptions where required;
- Google Play Billing for Android digital subscriptions where required;
- one normalized entitlement layer;
- no button, WebView, or external link designed merely to evade store fees;
- clear “managed by” label and cancellation route per purchase source.

## Validation matrix

### Automated sandbox

- monthly and annual checkout link creation;
- authenticated user-to-Freemius identity mapping;
- signature acceptance/rejection using raw fixture bodies;
- duplicate and out-of-order events;
- purchase -> active;
- cancellation -> active until paid-through date;
- renewal -> extended;
- refund/dispute -> expected entitlement transition;
- unknown event -> durable ignored/observed state;
- missed webhook -> reconciliation repair;
- `BILLING_ENABLED=false` behavior;
- sandbox IDs cannot load in live mode and vice versa.

### Hosted sandbox

- real Freemius hosted checkout;
- success/cancel redirect and abandoned checkout;
- webhook delivery through stable public HTTPS;
- customer portal, invoice, plan change, payment update, cancellation;
- webhook replay and delayed delivery;
- PostHog funnel contains no sensitive/payment data.

### Production smoke before beta

- written product acceptance and completed verification;
- founder/legal entity and payout method accepted;
- smallest permitted live purchase with a dedicated test buyer;
- invoice/tax display correct for the test buyer;
- entitlement granted only from verified state;
- cancellation and refund completed;
- refunded entitlement and ledger reconciled;
- payout/earnings entry visible;
- support and incident screenshots/artifacts saved with sensitive values redacted.

No public paid launch occurs while any production smoke gate is missing.

## Operational reports and alerts

Daily:

- checkout/payment/webhook errors;
- processing lag and dead letters;
- Freemius subscriptions versus local active entitlements;
- refunds/disputes and support SLA;
- new revenue, fees, tax, net balance, and AI variable cost.

Monthly:

- Freemius payout reconciliation to accounting/bank;
- realized revenue share, gateway, FX, refund, and dispute cost;
- involuntary churn/dunning recovery;
- renewal and cancellation cohorts;
- regional checkout completion and unsupported-method feedback;
- access/secret review and webhook endpoint test;
- current Freemius pricing, country, currency, and prohibited-product policy review.

## Implementation sequence

1. Secure written product acceptance and maker/payout eligibility.
2. Create sandbox SaaS product, Plus plan, monthly/annual pricing, refund policy, and buyer-facing copy.
3. Define provider-neutral billing schemas and event/entitlement state machine with tests.
4. Implement server-side checkout and portal endpoints.
5. Implement raw-body signed webhook receipt, durable event inbox, and worker projection.
6. Implement reconciliation and operational reports.
7. Build Billing UI, cancellation paths, and analytics allowlist.
8. Complete automated and hosted sandbox matrix.
9. Configure isolated live IDs/secrets and complete the live smoke cycle.
10. Open the capped paid beta only after the evidence record is approved.

## Primary Freemius references

- [SaaS integration](https://freemius.com/help/documentation/saas/saas-integration/)
- [Checkout capabilities](https://freemius.com/help/documentation/checkout/)
- [Events and webhooks](https://freemius.com/help/documentation/saas/events-webhooks/)
- [Merchant-of-Record pricing](https://freemius.com/help/documentation/getting-started/our-pricing/)
- [Supported countries](https://freemius.com/help/documentation/selling-with-freemius/supported-countries/)
- [Supported currencies](https://freemius.com/help/documentation/selling-with-freemius/multi-currency/)
- [Allowed and prohibited products](https://freemius.com/help/documentation/selling-with-freemius/allowed-prohibited-products/)
- [SaaS/app refund policy](https://freemius.com/help/documentation/saas/setup-refund-policy/)

Recheck all references immediately before onboarding completion and every public market launch.
