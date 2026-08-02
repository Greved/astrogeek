# Phase 1 Concierge Web Alpha Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and verify the complete Phase 1 invited-user Astrogeek web alpha described by the launch-plan documents.

**Architecture:** A Bun workspace contains a Next.js web app, Hono API, worker, and focused domain packages around PostgreSQL. Deterministic chart facts remain isolated from AI and providers; readings flow through approved knowledge, schema-checked AI, safety checks, and immutable provenance.

**Tech Stack:** Bun, TypeScript, Next.js, Hono, Zod, PostgreSQL, Drizzle ORM, pg-boss, Astronomy Engine, Vitest, Playwright, Docker Compose, GitHub Actions, Remotion in Content Factory.

## Global Constraints

- Follow root `AGENTS.md` and the complete `docs/astrogeek-launch-plan/` bundle.
- English-first, age 18+, Western tropical, no Russia, no Telegram.
- AI never calculates or changes chart facts and never introduces unsupported fact references.
- Unknown birth time omits precise houses, Ascendant, and Midheaven.
- Freemius charging is disabled until external approval and payout evidence exist.
- Every independently reviewable feature uses its own branch and atomic commits.
- Every behavior change follows a witnessed red-green-refactor test cycle.

---

### Task 1: Monorepo foundation and verification shell

**Branch:** `feature/phase-1-foundation`

**Files:**
- Create: `package.json`, `bunfig.toml`, `tsconfig.base.json`, `eslint.config.mjs`, `.prettierrc.json`
- Create: `scripts/verify-phase1.ts`, `scripts/check-workspaces.ts`
- Create: `.github/workflows/ci.yml`, `.env.example`, `infra/docker-compose.yml`
- Test: `tests/repository/foundation.test.ts`

**Interfaces:**
- Produces `bun run verify`, `bun run verify:phase1`, and workspace scripts used by every later task.

- [ ] Write a repository test that expects the required workspaces, scripts, CI jobs, safe environment example, and local PostgreSQL health check.
- [ ] Run `bun test tests/repository/foundation.test.ts` and confirm it fails because the manifests do not exist.
- [ ] Add the Bun workspace manifests, strict TypeScript/format/lint configuration, local PostgreSQL Compose service, and CI workflow.
- [ ] Run `bun test tests/repository/foundation.test.ts` and `bun run verify`; confirm both pass.
- [ ] Commit the coherent foundation as `chore: scaffold Phase 1 monorepo`.

### Task 2: Database schema and migration safety

**Branch:** `feature/phase-1-foundation`

**Files:**
- Create: `packages/database/src/schema/*.ts`, `packages/database/src/client.ts`, `packages/database/src/index.ts`
- Create: `packages/database/drizzle.config.ts`, `packages/database/migrations/0000_phase1.sql`
- Test: `packages/database/test/schema.test.ts`, `packages/database/test/migrations.test.ts`

**Interfaces:**
- Produces typed tables and repositories for users, consents, birth profiles, charts, readings, feedback, reflections, sessions, audit events, billing inbox events, and jobs.

- [ ] Write tests asserting required tables, immutable chart/provenance columns, consent versions, audit metadata, and migration idempotence.
- [ ] Run the package tests and confirm missing schema/migration failures.
- [ ] Implement focused schema modules, relations, exports, and the initial migration without storing sensitive text in analytics tables.
- [ ] Start PostgreSQL with `docker compose -f infra/docker-compose.yml up -d postgres`, apply the migration twice against disposable databases, and confirm the second check is clean.
- [ ] Run package and repository verification, then commit as `feat(database): add Phase 1 schema and migration`.

### Task 3: Magic-link authentication, consent, and authorization

**Branch:** `feature/phase-1-foundation`

**Files:**
- Create: `packages/auth/src/{tokens,sessions,authorize}.ts`, `packages/auth/src/index.ts`
- Create: `apps/api/src/routes/auth.ts`, `apps/api/src/middleware/session.ts`
- Test: `packages/auth/test/*.test.ts`, `apps/api/test/auth.test.ts`

**Interfaces:**
- Consumes database repositories from Task 2.
- Produces `requestMagicLink`, `consumeMagicLink`, `requireUser`, `requireAdmin`, and versioned age/product consent recording.

- [ ] Write tests for one-time expiry, token hashing, replay rejection, anonymous merge, 18+ consent, and admin allowlist/audit behavior.
- [ ] Run the focused tests and confirm expected missing-behavior failures.
- [ ] Implement cryptographically random hashed tokens, secure cookie sessions, explicit consent records, and audited admin authorization.
- [ ] Run focused and full verification, then commit as `feat(auth): add magic-link sessions and consent`.

### Task 4: Deterministic astrology engine

**Branch:** `feature/phase-1-astrology-engine`

**Files:**
- Create: `packages/astrology-engine/src/{contracts,calculate,signs,angles,houses,aspects,transits,relevance,hash}.ts`
- Create: `packages/test-fixtures/src/charts/*.json`, `packages/test-fixtures/src/chart-catalog.ts`
- Test: `packages/astrology-engine/test/{calculate,properties,golden,unknown-time}.test.ts`

**Interfaces:**
- Produces `calculateNatalChart(input: BirthInput): ChartFacts`, `calculateDailyTransits(chart, instant)`, and deterministic fact hashes.

- [ ] Write contract/property tests for longitude normalization, sign boundaries, aspect symmetry, UTC/DST conversion, and unknown-time omissions.
- [ ] Run the focused tests and confirm they fail because the engine is absent.
- [ ] Implement the pure engine around pinned Astronomy Engine and timezone dependencies, including major aspects and Placidus/Whole Sign fallback behavior.
- [ ] Add at least 100 immutable, source-labelled golden cases and tolerance assertions covering the roadmap matrix.
- [ ] Run engine tests twice to prove deterministic output, run full verification, and commit in atomic engine/fixture commits.

### Task 5: Interpretation knowledge and AI safety boundary

**Branch:** `feature/phase-1-readings`

**Files:**
- Create: `packages/interpretation-knowledge/content/en/*.yaml`, `packages/interpretation-knowledge/src/*.ts`
- Create: `packages/ai-orchestration/src/{contracts,provider,openclaw,fake,generate,safety}.ts`
- Test: `packages/interpretation-knowledge/test/*.test.ts`, `packages/ai-orchestration/test/*.test.ts`

**Interfaces:**
- Produces approved-unit retrieval and `generateReading(brief: ReadingBrief): Promise<ReadingResult>` with deterministic fallback.

- [ ] Write tests proving draft/rejected units cannot be retrieved, fact references cannot escape the brief, unsafe topics redirect, prohibited wording fails, and unavailable AI returns approved deterministic copy.
- [ ] Run focused tests and confirm failures for missing retrieval/generation behavior.
- [ ] Implement versioned YAML loading, provider-neutral structured generation, OpenClaw adapter, fake provider, schema validation, and safety result recording.
- [ ] Run focused and full verification, then commit knowledge and AI boundaries separately.

### Task 6: Chart, daily reading, and bounded follow-up API/worker

**Branch:** `feature/phase-1-readings`

**Files:**
- Create: `packages/contracts/src/{birth,chart,reading,feedback,errors}.ts`
- Create: `apps/api/src/routes/{places,profiles,charts,readings,feedback}.ts`
- Create: `apps/worker/src/jobs/{generate-reading,send-email}.ts`
- Test: `apps/api/test/{charts,readings,feedback}.test.ts`, `apps/worker/test/generate-reading.test.ts`

**Interfaces:**
- Produces versioned REST endpoints for confirmed birth profiles, immutable charts, one daily reading, bounded follow-up chips, provenance, reactions, and reflections.

- [ ] Write API/worker tests for exact/approximate/unknown time, idempotent chart creation, one-daily selection, bounded questions, safety redirects, provenance persistence, and feedback privacy.
- [ ] Run focused tests and confirm route/job failures.
- [ ] Implement Zod boundaries, problem-details errors, idempotent repositories/jobs, and synthetic place/email adapters behind interfaces.
- [ ] Run focused integration tests against PostgreSQL and full verification, then commit as focused API and worker changes.

### Task 7: Responsive web alpha

**Branch:** `feature/phase-1-web-alpha`

**Files:**
- Create: `apps/web/app/**`, `apps/web/components/**`, `apps/web/lib/api.ts`, `apps/web/styles/**`
- Test: `apps/web/test/*.test.tsx`, `tests/e2e/alpha-journey.spec.ts`

**Interfaces:**
- Consumes Task 6 APIs and exposes sample, onboarding, confirmation, Big Three/full-chart skeleton, daily card, evidence drawer, follow-up, save/react/reflect, and AI disclosure experiences.

- [ ] Write component tests and a Playwright journey covering value-before-signup, 18+ consent, unknown-time explanation, evidence/provenance, account save, feedback, keyboard navigation, and narrow viewport behavior.
- [ ] Run focused tests and confirm missing-page/component failures.
- [ ] Implement accessible responsive pages with localizable message keys, visible uncertainty, no color-only meaning, and no unrestricted chat input.
- [ ] Run component, E2E, accessibility smoke, production build, and full verification; commit by coherent journey slices.

### Task 8: Founder support view and service email

**Branch:** `feature/phase-1-operations`

**Files:**
- Create: `apps/api/src/routes/admin.ts`, `apps/web/app/admin/**`
- Create: `packages/email/src/{provider,smtp,file-sink,templates}.ts`
- Test: `apps/api/test/admin.test.ts`, `packages/email/test/*.test.ts`, `tests/e2e/admin.spec.ts`

**Interfaces:**
- Produces protected reproducibility/feedback views and magic-link/service email delivery with local Mailpit/file sinks.

- [ ] Write tests for admin denial/audit, redaction, engine/provenance visibility, template safety, idempotent sends, and provider failure behavior.
- [ ] Verify expected failures, implement the minimum support/email behavior, then run focused and full verification.
- [ ] Commit support and email as separate atomic commits.

### Task 9: Freemius non-charging rehearsal

**Branch:** `feature/phase-1-billing-rehearsal`

**Files:**
- Create: `packages/billing/src/{contracts,config,provider,freemius,signature}.ts`
- Create: `packages/test-fixtures/src/freemius/*.json`, `docs/operations/freemius-phase1-evidence.md`
- Create: `apps/api/src/routes/billing-rehearsal.ts`
- Test: `packages/billing/test/*.test.ts`, `apps/api/test/billing-rehearsal.test.ts`

**Interfaces:**
- Produces environment-isolated configuration, raw-body HMAC verification, fixture rehearsal, and fail-closed checkout behavior.

- [ ] Write tests for raw-body signature accept/reject, constant-time comparison path, sandbox/live ID isolation, missing secrets, duplicate fixtures, redirect non-authorization, and `BILLING_ENABLED=false`.
- [ ] Run tests and confirm missing implementation failures.
- [ ] Implement the provider boundary and rehearsal endpoint without charging or granting entitlements.
- [ ] Add the sanitized evidence template with written-approval, KYC/payout, hosted-sandbox, and charging gates explicitly open.
- [ ] Run focused/full verification and commit code, fixtures, and evidence documentation atomically.

### Task 10: Astrogeek marketing pack and Content Factory vertical slice

**Branches:** `feature/phase-1-marketing-contract` in Astrogeek and `feature/astrogeek-phase-1` in `C:\projects\content-factory`.

**Files:**
- Create: `marketing/{product-pack,claims,brand,safety}.yaml`, `marketing/market-packs/en-global.yaml`
- Create in Content Factory: `startups/astrogeek/{trend-sources,trend-keywords,watchlists}.yaml`, `startups/astrogeek/market-sources/en-global.yaml`
- Create in Content Factory: `packages/video/src/astrology-explainer-short.ts`, `packages/video/src/astrology-explainer-short.test.ts`
- Create in Content Factory: `apps/remotion/src/compositions/AstrologyExplainerShort.tsx`, `apps/remotion/src/compositions/astrology-explainer-timeline.ts`, `apps/remotion/src/compositions/astrology-explainer-timeline.test.ts`
- Create in Content Factory: `content/astrogeek/videos/why-birth-time-matters/{brief,data,render-manifest,review}.yaml`, `content/astrogeek/videos/why-birth-time-matters/{script.md,props.json}`
- Modify in Content Factory: `packages/video/src/index.ts`, `apps/remotion/src/Root.tsx`, `apps/remotion/src/render.ts`, `apps/remotion/src/video-types.ts`
- Test: `tests/marketing/contracts.test.ts`, Content Factory `packages/video/src/astrology-explainer-short.test.ts`, and `apps/remotion/src/compositions/astrology-explainer-timeline.test.ts`

**Interfaces:**
- Produces a versioned offline marketing contract and one source-backed `AstrologyExplainerShort` rendered artifact.

- [ ] Write Astrogeek contract tests that reject Telegram, Russia, unsupported claims, missing sources, and private-user fields.
- [ ] Verify failures, implement the minimum YAML packs and validators, then run full Astrogeek verification.
- [ ] Preserve Content Factory changes, create its dedicated branch/worktree, and write failing config/schema/registry tests using its established patterns.
- [ ] Add Astrogeek trend configuration and one Zod-backed Remotion explainer, render representative frames and final MP4, and inspect them visually.
- [ ] Run both repositories' relevant/full verification and commit/push each repository independently.

### Task 11: Phase 1 evidence ledger and completion audit

**Branch:** `feature/phase-1-operations`

**Files:**
- Create: `docs/operations/phase-1-evidence.yaml`, `docs/operations/phase-1-runbook.md`
- Modify: `scripts/verify-phase1.ts`
- Test: `tests/repository/phase1-verifier.test.ts`

**Interfaces:**
- Produces a machine-readable result for every Phase 1 scope item and exit gate, preserving `open-human`, `open-provider`, and `open-cohort` states.

- [ ] Write verifier tests proving missing or fixture-only evidence cannot satisfy external gates and every roadmap bullet has a unique evidence mapping.
- [ ] Confirm failures, implement the ledger/schema/verifier, and capture fresh command outputs for all automated requirements.
- [ ] Run `bun run verify`, `bun run verify:phase1`, production builds, Compose health smoke, and the E2E alpha journey.
- [ ] Re-read all launch-plan documents, map every Phase 1 deliverable/gate to authoritative evidence, and correct any missing implementation.
- [ ] Commit the verifier/runbook, merge verified feature branches into `main`, push them, and report open external gates separately from completed code.
