# 11 — Phased launch, operating model, and gates

The roadmap is gate-driven. Calendar ranges assume one founder and should stretch rather than force unsafe or unvalidated releases.

## Phase 0 — Discovery and foundations (weeks 1-4)

Outcomes:

- 20-30 behavioral interviews across target English users;
- interactive prototype and 7-day concierge experience;
- real-price purchase-intent test without charging for an undelivered product;
- defined Western-tropical doctrine and fractional astrologer/editor relationship;
- product safety policy and initial claims register;
- architecture decision records;
- Content Factory Astrogeek configuration plan.

Build only enough deterministic calculation to generate the tested examples, or calculate manually with documented validation during early interviews.

Exit gate:

- at least 10 participants use the experience repeatedly;
- at least 5 qualified users complete the defined purchase-intent action; actual charging waits for a usable product and Freemius approval;
- users can explain why an insight applies;
- no unresolved fundamental trust objection.

If this fails, narrow the audience/use case or reposition before platform work.

## Phase 1 — Concierge web alpha (weeks 5-10)

Scope:

- monorepo, CI, environments, database, auth;
- deterministic natal chart engine and golden fixtures;
- responsive onboarding and Big Three/full-chart skeleton;
- one personalized daily transit;
- bounded follow-up questions;
- reading provenance, feedback, and basic admin/support view;
- email service messages;
- Freemius product/onboarding submission, sandbox configuration, webhook fixtures, and non-charging checkout rehearsal;
- initial owned interpretation units;
- Content Factory trend config and first source-backed Remotion template.

Cohort: 30-50 invited users.

Exit gate:

- chart facts meet tolerance suite;
- no critical safety/privacy issues;
- written Freemius product acceptance and maker/payout eligibility are recorded before any Phase 2 charge;
- >=20% week-4 retained users as an early directional threshold;
- usefulness average >=4/5 with qualitative specificity evidence;
- founder can operate support and content in <=10 hours/week outside development.

## Phase 2 — Private paid beta (weeks 11-18)

Scope:

- verified Freemius subscription/one-off checkout and entitlement ledger;
- customer portal, webhook lifecycle, API reconciliation, refunds, and payout route;
- full core natal interpretation;
- history/journaling and explicit memory controls;
- WhatsApp opt-in reminder experiment;
- report generation/export to Backblaze B2;
- analytics funnel, costs, reliability dashboards;
- model/prompt evaluation and canary process;
- privacy export/delete and incident runbooks;
- SEO foundation, creator cohort, regular content/Remotion cycle;
- backups and restore test on Hetzner/B2.

Cohort: 200-500 users, deliberately capped.

Exit gate:

- D30 paid retention >=45% as an initial target, adjusted by billing interval/cohort maturity;
- Freemius production purchase, signed webhook, customer portal, cancellation, refund, and payout evidence are complete;
- AI cost <=15% of net revenue;
- unsupported-fact and safety error rates below documented release thresholds;
- cancellation/refund/delete work end to end;
- at least one non-founder acquisition channel produces retained users;
- support/incident load remains sustainable solo.

## Phase 3 — English public web launch (months 5-7)

Scope:

- production hardening and public terms/policies;
- scalable landing/SEO content with quality gates;
- creator/affiliate program;
- privacy-safe referral/share loop;
- regular trend-to-video production;
- lifecycle email and bounded WhatsApp;
- pricing and annual plan experiments;
- self-service support and status communication;
- accessibility and performance pass.

Exit gate for further expansion:

- several cohorts show stable D30/renewal behavior;
- organic/referral >=35% of activated new users;
- contribution margin and payback are understood;
- founder operations fit a documented weekly schedule;
- critical product journeys meet SLOs.

## Phase 4 — Native mobile (months 7-9, only if earned)

Scope:

- Expo iOS/Android app focused on daily use;
- platform billing, restore, cancellation guidance, account deletion;
- push preferences and one useful widget;
- store privacy labels/data safety forms;
- native accessibility/device testing;
- app-store creative generated through approved Content Factory pipeline.

Do not pause web learning for feature parity. Native should improve retention and discovery for proven journeys.

## Phase 5 — Localization experiments (after stable English economics)

1. Spanish landing/content concierge in Mexico and Spanish-speaking US.
2. Local pricing/payment/legal test.
3. Neutral-Spanish product beta.
4. Select one South American follow-on from evidence.
5. Brazilian Portuguese discovery and creator/checkout prototype.
6. India/diaspora paid prototype; decide whether to fund a Vedic engine track.

Each launch has a local editor, legal register, sources/watchlist, claims pack, support plan, payment validation, and kill criteria.

## Solo-founder weekly operating rhythm

| Cadence | Work |
|---|---|
| daily | incidents/support, core funnel anomaly, scheduled job/backup check |
| twice weekly | user interviews or support calls; content approvals |
| weekly | product cohort review, AI cost/quality sample, experiment decision, Content Factory trend/metrics review |
| fortnightly | ship one measurable product improvement; evaluate prompt/model changes |
| monthly | financial close, access review, restore sample, legal/claims register, competitor/market review |
| quarterly | full restore test, retention/pricing strategy, vendor and subprocessors review, market sequencing |

Automate summaries and drafts, not accountability. One founder remains named owner for payments, privacy, safety, production, and marketing approvals until roles are delegated.

## Initial service objectives

- public API/web availability: 99.5% monthly target during beta;
- chart calculation p95: <500 ms after place/timezone resolution;
- standard reading completion p95: <60 seconds or clear asynchronous status;
- daily notification batch completes within agreed local-time window;
- zero silent loss of paid report jobs;
- restore point objective: <=24 hours initially, improved with revenue/risk;
- restore time objective: <=4 hours initially;
- critical privacy/safety incident: immediate page/feature disable capability.

These are planning objectives, not promises to customers until measured.

## Lean infrastructure budget controls

Provision the smallest production-safe Hetzner resources after load testing; keep staging off or scaled down when unused. Backblaze lifecycle policies remove expired exports and old non-required artifacts. PostgreSQL plus pg-boss avoids another queue bill. Use free/low-cost analytics and email tiers only when their privacy and limits fit.

Maintain a monthly cost sheet:

- Hetzner compute/volumes/traffic/backups;
- Backblaze storage/download/API operations;
- domain/email/monitoring;
- AI by feature/model;
- geocoding/place lookup;
- WhatsApp/email sends;
- Freemius revenue share, gateway/FX/refund/dispute costs, and app-store fees;
- fractional astrology, legal, localization, and creative review;
- creator tests and paid media.

People-quality costs (astrology editor, legal review, native localization) should be budgeted deliberately; replacing them with unreviewed AI is false economy.

## Risk register

| Risk | Early signal | Mitigation/kill switch |
|---|---|---|
| novelty without retention | day-2/week-2 collapse | narrow daily use case; stop channel expansion |
| generic AI prose | “could apply to anyone” feedback | stronger fact selection, approved units, show evidence |
| chart inaccuracies | support discrepancies/golden failures | versioned engine, disable affected feature, recalculate |
| safety harm/fear marketing | reports, distress, high-pressure conversion | blocked claims, human review, disable templates/routes |
| AI cost spike | cost per active/paid user rises | routing/caps/caching/fallback, price/allowance changes with notice |
| solo-founder overload | support/content consumes roadmap | cap cohorts, reduce channels/features, improve self-service |
| Freemius approval or payout failure | product rejected, KYC blocked, reserve/payout unavailable | obtain written product acceptance and verify entity/payout route before charging; keep billing boundary portable |
| local-payment mismatch | low conversion in Mexico/Brazil/India | measure Freemius checkout by market; do not claim unsupported MXN/BRL/INR, OXXO/Pix/UPI; reconsider expansion only from evidence |
| localization harms meaning | high reports/low usefulness | local editor, small cohort, rollback market pack |
| platform policy change | rejected templates/store build | bounded channel adapters, web-first owned relationship |
| marketing automation invents claims | unsupported content draft/publish | claims IDs, source gates, human approval, publishing kill switch |
| OpenClaw outage/change | failed generation/latency | provider interface, deterministic fallback, circuit breaker |
| Content Factory coupling | product deploy waits on marketing repo | offline export/import contract; no runtime dependency |

## Definition of launch-ready

The product is launch-ready only when:

- calculation accuracy and unknown-time behavior are tested;
- every generated claim is traceable and safety checked;
- Freemius checkout, signed webhooks, reconciliation, customer portal, cancellation, refund, invoice, payout evidence, export, deletion, and restore work;
- terms/privacy/AI disclosure/channel consent are reviewed;
- monitoring, incident response, and kill switches exist;
- support load and unit economics are visible;
- content/creator assets have source and approval records;
- Russia/Telegram exclusions are encoded in configurations;
- the founder can operate a bad week, not only a normal demo day.
