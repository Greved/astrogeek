# 10 — Monetization, economics, and analytics

## Pricing strategy

Use transparent, locally tested pricing—not one global USD number converted mechanically. The first paid tests should compare a subscription against one-off depth.

Suggested English-market starting hypotheses, not final prices:

- Plus monthly: USD 8-12;
- Plus annual: 7-9 monthly equivalents, shown with full annual charge;
- deep-dive report: USD 9-25 depending on scope;
- low-cost founder beta: fixed limited cohort, with price grandfathering stated clearly.

Do not use a default free trial that silently becomes expensive. Consider a free tier plus immediate paid value instead. If a trial is tested, display charge date/amount and send a reminder.

Localization hypotheses:

- Mexico/Spanish LATAM: use Freemius for web subscriptions and test supported currencies/methods, but measure conversion loss because MXN/OXXO are not currently documented;
- Brazil: use Freemius for the initial web test, but do not claim BRL/Pix support unless Freemius confirms it; treat missing localization as an explicit experiment constraint;
- India: Freemius can support an initial card/PayPal web experiment if onboarding permits, but INR/UPI are not currently documented and mass-market payment fit remains unresolved;
- native apps: account for Apple/Google fees and platform billing restrictions;
- web: Freemius is the selected Merchant of Record for subscriptions and eligible one-off purchases, subject to product approval, KYC/payout verification, sandbox validation, and production checkout validation.

## Freemius commercial model

Freemius’s current SaaS/software documentation states a 4.7% revenue share per successful transaction, plus underlying gateway fees. It says there are no setup/monthly/payout fees, while refunds may leave non-refundable processor fees and lost disputes may create processor dispute fees. Record the actual contract/dashboard terms at onboarding; the public rate is a planning input, not a permanent contractual guarantee.

Why it is selected:

- Merchant-of-Record handling for applicable global sales tax/VAT, invoices, and remittance;
- hosted/embedded checkout without holding card data;
- monthly/annual subscriptions, trials, upgrades/downgrades, proration, coupons, dunning, and one-off purchases;
- customer portal for invoices, payment method, plans, and cancellation;
- signed webhook events and REST/JavaScript SDK integration;
- no fixed monthly platform fee, which suits early bootstrapped revenue.

Boundaries:

- Astrogeek still owns privacy, product safety, claims, cancellation discoverability, support, corporate tax/accounting, and correct fulfillment;
- Freemius is not currently a complete local-payment solution for Mexico, Brazil, or India;
- Apple/Google billing remains necessary where store policy requires it;
- Freemius must approve Astrogeek’s exact adult-only astrology software positioning in writing before paid launch;
- all current fees, reserves, payout timing, supported seller country, bank route, currencies, and prohibited-product terms must be captured in an onboarding evidence record.

## Entitlements, not vendor flags

Model access in Astrogeek’s own entitlement system. Payment webhooks create immutable payment events; a reconciler derives entitlements. This permits web and app-store purchases, refunds, grace periods, gifts, and future provider migration without scattering vendor state through product code.

Required payment controls:

- Freemius `x-signature` verification over the exact raw body using the product secret key and timing-safe comparison;
- idempotent signed webhooks, deduplicated by external event/resource identity;
- append-only payment event ledger;
- explicit subscription status and effective period;
- retry/grace policy that does not mislead users;
- scheduled API reconciliation for missed/out-of-order events;
- native restore-purchase support when Apple/Google billing is added;
- visible invoices/receipts and renewal date;
- direct Freemius customer-portal access plus a clear cancellation and account-deletion distinction;
- refund/support tooling;
- daily reconciliation and alert on mismatch;
- sandbox/live isolation for product, plan, monthly-pricing, annual-pricing, public-key, and secret-key values;
- documented Freemius tax scope and separate accounting for payouts, fees, refunds, and corporate income.

For the first paid plan, configure one Plus plan with distinct monthly and annual pricing IDs. Do not duplicate monthly and annual as unrelated product plans, and do not infer IDs from display prices. One-off reports use separate pricing/product configuration and map to non-recurring entitlements.

## Unit economics

Measure contribution margin per cohort:

```text
Net revenue
- payment/store fees
- refunds and chargebacks
- AI inference
- WhatsApp/email delivery
- storage/compute allocation
- creator/affiliate commission
- variable support
= contribution margin
```

Targets for private beta:

- AI cost <=15% of net revenue, with a plan to reach <=10%;
- total variable service cost <=25% of net revenue;
- Freemius revenue share, gateway fees, currency conversion, refunds, and disputes captured from actual payout data rather than a single assumed percentage;
- gross/contribution margin visible by plan, report, country, and AI route;
- no paid acquisition scaling without credible contribution payback;
- enough cash buffer for refund/chargeback and annual-plan obligations.

Use real cohort data to set CAC limits. A simplistic `price × months` LTV is not acceptable before retention matures.

## North-star and funnel

Recommended north-star metric:

> Weekly retained users who complete a personalized insight and take a meaningful action (save, reflect, ask a grounded follow-up, or share).

Core funnel:

1. landing visit;
2. birth input started/completed;
3. chart calculated;
4. first insight viewed;
5. evidence drawer opened;
6. meaningful action;
7. account saved;
8. day-2 / week-1 / week-4 return;
9. paywall viewed;
10. purchase/renewal/refund.

## Metrics by phase

### Activation

- chart-completion rate;
- time to first meaningful insight;
- first-insight usefulness rating;
- percentage taking a meaningful action;
- onboarding drop-off by field and unknown birth time.

### Retention

- D1, D7, D30 and week-4 retention;
- useful days per active week;
- daily versus weekly notification cohort retention;
- journal/follow-up usage and retention correlation;
- paid renewal and voluntary/involuntary churn;
- reactivation without manipulative notifications.

### Quality and trust

- unsupported chart-fact rate from evaluation samples;
- safety refusal/redirect accuracy;
- user-reported factual error rate;
- “generic” feedback rate;
- usefulness and tone scores;
- unknown-time misunderstanding rate;
- AI disclosure comprehension;
- deletion/export completion and support volume.

### Growth

- activated users per content asset/creator/keyword;
- share-to-activation rate;
- organic/referral share;
- creator cohort D30 and paid conversion;
- landing experiment lift;
- content production cycle time;
- winner variant performance versus parent.

### Reliability and cost

- chart calculation latency/error;
- reading queue time, AI latency/error, schema repair rate;
- notification delivery/opt-out/complaint;
- cost per generated reading and retained paid user;
- job retry/dead-letter count;
- backup/restore test status.

## Analytics privacy

Define a typed analytics event catalog. Allow identifiers, feature/version, coarse market, experiment, status, duration, and cost. Prohibit exact birth values, coordinates, chart narrative, questions, journal content, phone/email, generated prose, or free-text errors.

PostHog feature flags/experiments may be used, but critical entitlement/safety logic must not depend solely on a third-party client flag.

## Decision thresholds

Directional launch gates:

| Decision | Evidence required |
|---|---|
| build native mobile | two mature web cohorts with meaningful week-4 retention plus a native-specific return hypothesis |
| add WhatsApp broadly | opt-in cohort shows return lift with low opt-out/complaints and manageable cost |
| localize Mexico | English product is stable; Spanish concierge activation >=80% of English and payment intent exists |
| expand across LATAM | Mexico/Spanish cohort retains and a second country validates pricing/channel fit |
| launch Brazil | Portuguese editor, local payment plan, creator/source pack, legal review, and acquisition test pass |
| build Vedic engine | India/diaspora interviews and paid prototype prove demand for the proposed product, not astrology generally |
| scale paid media | mature contribution margin and payback, retained cohorts, repeatable creative |
| increase model cost | blinded evaluation shows material user/business improvement exceeding incremental cost |

Additional Freemius gates:

| Decision | Evidence required |
|---|---|
| open paid beta | written product acceptance/KYC, valid payout route, sandbox lifecycle E2E, production-mode smoke purchase/refund, signed public webhook delivery, customer portal and cancellation tested |
| offer annual plan | renewal terms and full annual charge are clear; refund/cash-reserve policy approved; annual entitlement lifecycle tested |
| sell one-off AI reports | Freemius configuration supports the product; consumptive-usage refund wording is clear and compatible with mandatory consumer rights |
| sell in Mexico/Brazil/India | actual Freemius checkout method/currency conversion data is acceptable or a later approved billing path exists |
