# Phase 1 Concierge Web Alpha Design

Status: approved for implementation  
Source: `docs/astrogeek-launch-plan/`  
Roadmap slice: Phase 1 in `11-roadmap-and-operations.md`

## Outcome

Deliver an invited-user web alpha that calculates trustworthy Western-tropical natal facts, explains the Big Three and one daily transit, accepts one bounded follow-up, records provenance and usefulness feedback, and can be operated by one founder. Billing remains non-charging until Freemius and payout gates are evidenced.

## Delivery model

Build a vertical slice in a modular Bun/TypeScript monorepo. Ship each independently reviewable subsystem from a dedicated feature branch with atomic test-and-code commits. Merge only after that branch passes its relevant tests plus the repository-wide verification command.

## Repository architecture

```text
apps/
  api/                 Hono HTTP API and internal support endpoints
  worker/              durable reading and email jobs
  web/                 Next.js responsive product
packages/
  astrology-engine/    pure deterministic chart/transit calculations
  contracts/           Zod request, response, event, and CLI contracts
  database/            Drizzle schema, migrations, repositories
  interpretation-knowledge/ approved and versioned interpretation units
  ai-orchestration/     provider-neutral structured generation and safety
  auth/                 sessions, magic-link tokens, and authorization
  email/                provider-neutral service-message delivery
  billing/              disabled-by-default Freemius rehearsal boundary
  analytics/            typed privacy-safe event allowlist
  test-fixtures/        chart, AI, webhook, and journey fixtures
marketing/              product, claim, brand, safety, and market packs
infra/                  local Compose and environment/operations assets
```

Apps may depend on packages. Domain packages must not depend on apps or provider implementations. `astrology-engine` has no database, network, billing, or AI dependency.

## Alpha journey

1. A visitor views a complete sample insight before sharing personal data.
2. They confirm they are 18+, enter birth date/place, choose exact, approximate, or unknown time, and confirm the resolved place/timezone.
3. A deterministic engine creates immutable, versioned chart facts. Unknown time suppresses houses, Ascendant, and Midheaven and explains the limitation.
4. The visitor sees Big Three/full-chart structure, one specific insight, its underlying facts, and AI/provenance disclosure.
5. They optionally choose relationships, career, self, or reflection as the current focus.
6. A deterministic relevance selector chooses one daily transit. Structured AI may compose approved facts and interpretation units; a deterministic fallback keeps the journey available.
7. The visitor may select one of a bounded set of follow-up chips. Unsupported or high-risk questions are refused or redirected.
8. Saving progress triggers magic-link account creation. The user may react to usefulness and submit a short reflection.
9. Founder-only support screens expose reproducible chart/reading versions, safety state, feedback, and operational status without revealing secrets.

## Deterministic engine

Use the MIT Astronomy Engine package for astronomical positions and an Astrogeek-owned layer for tropical signs, houses, angles, major aspects, transits, retrograde state, and relevance scoring. All public calculation input/output uses the `BirthInput` and `ChartFacts` contracts defined by the roadmap.

The test suite contains at least 100 immutable golden cases spanning centuries, hemispheres, DST transitions, leap days, polar-adjacent coordinates, sign boundaries, and all time-accuracy states. Fixtures record their reference source and tolerance. Independent house/angle and editorial review remain named evidence gates where automation cannot prove them.

## Readings and safety

Interpretation units are owned YAML records with review status and prohibited claims. Only `approved` units enter generation. A `ReadingBrief` contains fact references, unit IDs, optional focus, locale, uncertainty, and prohibited topics.

The AI provider returns schema-validated structured output. Fact references must resolve to the brief, prohibited wording is rejected, and high-risk topics are redirected. Every saved reading records chart-facts hash, engine/knowledge/prompt versions, provider route, safety result, generation time, and actor. No unrestricted chat endpoint is provided.

## Persistence and privacy

PostgreSQL stores users, consents, birth profiles, immutable charts, readings, feedback, reflections, magic-link sessions, audit events, billing rehearsal events, and durable jobs. Sensitive values never enter analytics or structured logs. Local development uses Docker Compose and synthetic fixtures.

Authentication uses one-time email magic links. A short-lived anonymous profile may be merged only after explicit account creation. Admin access uses an explicit allowlist and creates audit records.

## Billing rehearsal

Phase 1 implements provider-neutral billing contracts, isolated sandbox/live configuration validation, signed webhook fixtures, and a non-charging checkout rehearsal. `BILLING_ENABLED` defaults to `false`; checkout creation fails closed while webhook fixture validation remains available. No entitlement is granted from a redirect or unsigned event.

Written product acceptance, maker/KYC/payout eligibility, hosted sandbox evidence, and any live purchase remain external gates. The repository contains evidence templates and a verifier that reports them open until real sanitized artifacts are supplied.

## Content Factory boundary

Astrogeek exports versioned product, claim, brand, safety, and English-market packs. A separate Content Factory feature branch adds Astrogeek trend configuration, explicitly rejects Russia and Telegram, and supplies one source-backed `AstrologyExplainerShort` Remotion vertical slice. Content Factory remains an offline artifact consumer and never receives product-user data.

## Operations and verification

CI runs formatting, lint, typecheck, unit/integration tests, engine golden tests, migration validation, contract/safety tests, and production builds. Local health endpoints and structured logs support the founder. A Phase 1 verifier maps each roadmap scope item and exit gate to machine evidence, human evidence, or cohort evidence and never promotes missing external evidence.

Phase 1 implementation is complete when all code deliverables pass, the user journey works end-to-end with synthetic providers, the Content Factory artifact renders, and the evidence ledger truthfully distinguishes passed automation from still-open human/provider/cohort gates.
