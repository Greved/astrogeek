# 05 — TypeScript platform architecture

## Architecture decision

Start with a modular TypeScript monolith plus background worker, borrowing proven structural ideas from Sumvidy without copying its product-specific code. A solo founder should deploy one API, one worker, one web app, one PostgreSQL database, and one private AI adapter—not a microservice estate.

Recommended stack:

- runtime/package manager: Bun, with Node compatibility verified for every critical dependency;
- API: Hono;
- contracts/validation: Zod plus generated OpenAPI;
- database: PostgreSQL with Drizzle ORM and migrations;
- durable background work: pg-boss using the same PostgreSQL instance;
- web: Next.js responsive PWA;
- mobile: Expo/React Native only after the web retention gate;
- object storage: Backblaze B2 via its S3-compatible API;
- hosting: Hetzner VPS, Docker Compose initially;
- product analytics: PostHog with strict event allowlist and no journal/chat content;
- observability: OpenTelemetry-compatible traces, structured logs, health endpoints, and error monitoring;
- web billing: Freemius Merchant of Record through hosted checkout, REST/SDK integration, signed webhooks, and customer portal;
- AI access: provider-neutral orchestration plus a private OpenClaw-compatible adapter.

## Proposed repository shape

```text
astrogeek/
  apps/
    api/                 # Hono public/internal API
    worker/              # pg-boss jobs, AI generation, scheduled content
    web/                 # Next.js product and marketing site
    mobile/              # Expo, created only after gate
    openclaw-adapter/     # private OpenAI-compatible boundary, if self-hosted here
  packages/
    astrology-engine/    # pure deterministic calculations
    interpretation-knowledge/
    ai-orchestration/
    prompts/
    contracts/
    database/
    analytics/
    localization/
    design-system/
    test-fixtures/
  marketing/
    product-pack.yaml
    claims.yaml
    brand.yaml
    market-packs/
  infra/
    docker-compose.yml
    systemd/
    backup/
  docs/
```

Use strict dependency direction: apps depend on packages; domain packages do not import app or provider code. `astrology-engine` must have no database, AI, or HTTP dependencies.

## Domain modules

- Identity and consent
- Birth profiles and place/timezone resolution
- Chart calculation and versioning
- Interpretation knowledge and retrieval
- Readings and conversations
- User memory/journal
- Plans, entitlements, and usage ledger
- Notifications and channel preferences
- Billing, orders, subscriptions, refunds, and provider reconciliation
- Experiments and feature flags
- Safety incidents and feedback
- Admin/support audit tools

Each module owns its tables/use cases even while sharing one database and deployment.

## Key data entities

| Entity | Purpose | Important controls |
|---|---|---|
| `users` | identity and lifecycle | minimal PII, deletion state |
| `consents` | legal/channel/model-training choices | version, timestamp, source, revocation |
| `birth_profiles` | user-supplied birth input | uncertainty, encrypted sensitive fields |
| `charts` | immutable calculated facts | engine version, input hash, facts JSON/hash |
| `interpretation_units` | approved canonical knowledge | doctrine, locale, version, review status |
| `readings` | generated artifact | fact refs, prompt/model versions, safety result |
| `memories` | explicit user-approved context | source, sensitivity, expiry, delete control |
| `journal_entries` | private reflection | encrypted, excluded from analytics |
| `billing_customers` | map Astrogeek users to external billing identities | provider, external user/license IDs, no secret keys |
| `billing_events` | immutable normalized provider events | provider event ID, type, raw hash, received/processed state |
| `subscriptions` | local subscription projection | provider, external IDs, status, period, cancellation state |
| `entitlements` | access independent of payment vendor | source, plan/product, allowance, effective dates |
| `usage_ledger` | AI/report allowance | append-only, idempotency key |
| `notification_preferences` | channel/time/frequency | opt-in proof, timezone, quiet hours |
| `jobs` | pg-boss metadata | retry/dead-letter policy |
| `audit_events` | privileged changes | actor, reason, immutable retention |

## Request and job flow

```mermaid
flowchart LR
  U["Web / mobile user"] --> API["Hono API"]
  API --> DB[(PostgreSQL)]
  API --> E["Deterministic astrology engine"]
  API --> Q["pg-boss queue"]
  Q --> W["Worker"]
  W --> K["Interpretation knowledge"]
  W --> A["AI orchestration"]
  A --> O["OpenClaw adapter"]
  W --> B2["Backblaze B2"]
  W --> DB
  DB --> API
```

Fast calculations can run synchronously. AI readings, reports, localization drafts, notification batches, exports, and deletions run as idempotent jobs. The API returns a job/resource ID; clients poll or use server-sent events. Every job has bounded retries, a dead-letter state, and user-visible recovery behavior.

## API conventions

- versioned REST endpoints with generated OpenAPI;
- Zod validates at every external boundary;
- idempotency keys for purchase, report generation, and channel sends;
- cursor pagination;
- consistent problem-details errors with safe user messages;
- internal service authentication distinct from user sessions;
- webhook signature verification and replay protection;
- rate limits by IP, user, route, and abuse signal;
- entitlements checked server-side;
- no raw provider response exposed to clients.

## Authentication

Begin with magic-link/email OTP plus optional Google/Apple sign-in when useful. Support an anonymous trial profile stored client-side or in a short-lived server session, then explicitly merge it into an account. Avoid passwords and complex social identity until demanded.

## Freemius billing boundary

Freemius is authoritative for web transaction and subscription lifecycle facts; Astrogeek is authoritative for product access. Implement a `BillingProvider` boundary even though Freemius is the only initial web provider:

```ts
interface BillingProvider {
  createCheckout(input: CheckoutRequest): Promise<CheckoutSession>;
  createCustomerPortal(input: PortalRequest): Promise<PortalSession>;
  verifyWebhook(rawBody: Uint8Array, headers: Headers): VerifiedBillingEvent;
  fetchSubscription(externalId: string): Promise<ExternalSubscription>;
}
```

Freemius integration rules:

- create hosted checkout server-side using product, plan, and pricing IDs stored as configuration, never display prices as identifiers;
- bind checkout to the authenticated Astrogeek user through signed metadata/user mapping rather than trusting redirect parameters;
- treat the success redirect as UX only; grant access from a verified webhook or verified API reconciliation;
- verify `x-signature` over the exact raw request body using HMAC-SHA256 and the Freemius product secret key, with timing-safe comparison;
- persist/deduplicate the external event before processing and tolerate unknown future event types;
- normalize purchase, renewal, cancellation, expiration, plan change, refund, and dispute events into the local ledger;
- keep canceled users entitled through the paid-through period unless refund/expiration rules say otherwise;
- run scheduled reconciliation against Freemius to recover missed or out-of-order webhooks;
- provide a Freemius customer-portal link for billing details, invoices, plan changes, and cancellation;
- make `BILLING_ENABLED=false` stop new checkout creation while webhook synchronization and existing entitlements continue;
- keep sandbox and live product/plan/pricing IDs and secrets strictly separated.

Native Apple/Google purchase adapters can later implement the same normalized event and entitlement contracts without changing product feature checks.

## Backblaze B2 usage

Store only objects that benefit from blob storage:

- generated PDF/report exports;
- approved public share-card images;
- user export archives;
- encrypted operational backups;
- versioned static knowledge snapshots if needed.

Keep metadata and permissions in PostgreSQL. Use private buckets by default, short-lived signed URLs, checksum verification, lifecycle/retention rules, and separate backup credentials. Do not use public buckets for private readings or journals.

## Hetzner deployment

Initial topology:

- one appropriately sized Hetzner VPS for production application containers;
- managed-by-us PostgreSQL on a separate volume or second small VPS once revenue/risk justifies isolation;
- Caddy or Traefik for TLS and routing;
- Docker Compose with pinned images and health checks;
- systemd timers/services for backups and Git-based scheduled workflows;
- firewall allowing only 80/443 and restricted administrative access;
- off-site encrypted backups to Backblaze B2;
- documented restore test, not merely backup success.

Hetzner pricing changes; record live prices when provisioning instead of embedding a stale monthly amount in the plan.

## Environments and delivery

- local: Docker Compose, deterministic fixtures, fake AI provider;
- preview: per-branch web preview only if cost-effective, sharing staging services carefully;
- staging: production-like migrations and smoke tests with synthetic data;
- production: protected secrets, manual promotion gate, rollback image, migration backup.

CI should run format/lint, typecheck, unit tests, engine golden tests, contract tests, migrations check, prompt/evaluation smoke tests, dependency/security scanning, and container build. Deploy only immutable commits/tags.

## Scaling rule

Scale vertically and optimize prompts/queries before splitting services. Extract a service only if there is measured independent scaling, security, failure-isolation, or ownership need. Expected first extraction candidates are AI adapter and notification delivery—not astrology calculation.
