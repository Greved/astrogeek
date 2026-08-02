# Astrogeek contributor instructions

## Source of truth

- Read `docs/astrogeek-launch-plan/00-index.md` and the relevant linked documents before changing behavior.
- Use `docs/astrogeek-launch-plan/11-roadmap-and-operations.md` for phase scope and gates.
- Do not implement later-phase features early unless a current-phase contract requires them.

## Product boundaries

- Astrogeek is an English-first, 18+ Western-tropical reflection product, not a psychic marketplace or general life adviser.
- Calculations are deterministic. AI must never calculate or alter chart facts.
- AI output may use only structured chart facts and approved, versioned interpretation units.
- Refuse or redirect medical, legal, financial, fertility, mortality, crisis, guaranteed-outcome, and dependency-inducing content.
- Preserve uncertainty: unknown birth time means no precise houses, Ascendant, or Midheaven.
- Keep Russia and Telegram excluded from product, market, and channel configuration.
- Freemius charging stays disabled until written approval, payout eligibility, and required sandbox/live evidence exist.

## Architecture

- Use a Bun/TypeScript modular monorepo: Next.js web, Hono API, worker, PostgreSQL/Drizzle, and pg-boss.
- Apps depend on packages; domain packages never import app or provider code.
- Keep `packages/astrology-engine` pure, deterministic, and free of database, HTTP, and AI dependencies.
- Put AI, billing, email, place lookup, analytics, and storage behind provider-neutral interfaces.
- Validate external boundaries with Zod and do not expose secrets or provider payloads to clients.
- Keep sensitive birth, journal, question, and generated text out of analytics and logs.

## Engineering workflow

- Create a dedicated branch for each independently reviewable feature; do not develop directly on `main`.
- Use atomic commits: one coherent behavior or infrastructure change per commit, with its tests and documentation.
- Follow test-driven development: add a failing test, verify the failure, implement the minimum behavior, then rerun the relevant and full suites.
- Run format, lint, typecheck, unit/integration tests, engine golden tests, migration checks, and builds before merging.
- Preserve user changes and avoid unrelated refactors.
- Never commit secrets, `.env` values, sessions, downloaded media, generated binaries, or private user data.

## Operational evidence

- Treat human and external gates as open until evidence exists; never replace approval, cohort, editorial, legal, or live-provider evidence with fixtures.
- Record engine, knowledge, prompt/model, input/fact hashes, safety result, and generation time for every reading.
- Keep Content Factory integration artifact-based; it must not access production user data or become a runtime dependency.
