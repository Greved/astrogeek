# Phase 1 release runbook

This runbook verifies the invited web alpha without claiming that external launch gates have passed. Billing must remain disabled until the provider gate is closed with real evidence.

## Release candidate checks

From the repository root:

```powershell
bun install --frozen-lockfile
bun run verify
bun run verify:phase1
docker compose -f infra/docker-compose.yml up -d postgres
docker compose -f infra/docker-compose.yml ps
bun run --cwd packages/database migrate
```

Expected results:

- repository format, lint, typecheck, unit/integration, production build, accessibility, responsive browser, and admin browser checks pass;
- PostgreSQL reports healthy and migrations apply cleanly;
- `verify:phase1` returns `valid: true` while listing open provider, human, and cohort items;
- `.env.example` keeps `BILLING_ENABLED=false` and production rejects fixture secrets.

Fresh release-candidate verification on 2026-08-02:

- `bun run verify`: passed (90 repository/package tests, 4 web component tests, 6 desktop/mobile browser tests, production build);
- Compose PostgreSQL: healthy on the documented local port;
- database smoke: all 3 migrations applied through the idempotent migration runner;
- `bun run verify:phase1`: valid, with 10 automated passes and 6 open external items.

Do not commit `.env`, tokens, user birth data, provider payloads, or unredacted support artifacts.

## Content Factory evidence

Repository: `https://github.com/Greved/social-media-content-factory`

- branch: `feature/astrogeek-phase-1`
- market-contract commit: `c644645`
- explainer-template commit: `4b2404c`
- verified render record: `9e8ffe3` (manifest pins full source revision `4b2404c9a056defcee6692d53489d9b97bfe23f3`)
- verification: 81 tests passed; TypeScript passed
- render: `why-birth-time-matters.mp4`, 1080 x 1920, 30 fps, 24 seconds
- review: hook, three-input evidence, unknown-time policy, CTA, safe area, readability, and visible source passed visual inspection

The MP4 is intentionally ignored by git. Reproduce it in that repository with:

```powershell
bun run video:render -- --startup=astrogeek --video=why-birth-time-matters
```

## External gate closure

Never close a gate with mocks, fixtures, redirects, self-reported intent, or an undated screenshot.

| Gate | Required record |
| --- | --- |
| Safety/privacy | independent human sign-off tied to a release commit, with critical findings resolved |
| Freemius | sanitized written product acceptance, KYC/maker approval, payout eligibility, and hosted sandbox lifecycle |
| Week-4 retention | dated cohort definition, denominator, retained count, and calculation |
| Usefulness | aggregate score with response count plus redacted specificity review |
| Founder hours | four weekly totals separating development from support and content |

Additional pre-beta checks from the wider launch plan remain open even though they are not separate Phase 1 roadmap gates:

- compare angles and houses with two permitted public calculators and retain a redacted validation record;
- obtain a practicing Western astrologer's semantic review of a diverse chart set and the initial interpretation doctrine;
- complete terms, privacy, AI disclosure, incident-response, data-rights, and subprocessor review before a paid beta;
- exercise hosted checkout, reconciliation, portal, cancellation, refund, invoice, payout, export, deletion, and restore flows before calling the product launch-ready.

When valid evidence exists, add its repository-relative path to `phase-1-evidence.yaml`, set `state: external-pass`, and provide non-fixture external metadata. Re-run `bun run verify:phase1` before considering Phase 2 charging or expansion.

## Rollback

- Keep or restore `BILLING_ENABLED=false` if any billing or entitlement evidence is uncertain.
- Disable the affected provider adapter; deterministic chart calculation and local file email remain independently testable.
- Revert the release commit or redeploy the last verified image if health, migration, safety, or privacy checks fail.
- Preserve audit records and never repair production by editing immutable chart or completed-reading rows.
