# 09 — Content Factory, trendwatch, and video automation

## Decision

Use `C:\projects\content-factory` as Astrogeek’s shared marketing production plane. Do not rebuild trend watching, content artifacts, experiment tracking, or Remotion inside Astrogeek.

The live Content Factory already provides:

- Git-backed YAML/JSON artifacts;
- startup-specific trend source configuration;
- YouTube, Google search, Reddit, RSS, social-import, and TikTok research adapters;
- local-session TikTok and Instagram Reels collectors plus manual URL/yt-dlp fallback;
- normalization, deduplication, scoring, clustering, decomposition, and idea generation;
- living trend state and append-only experiment tracking;
- reusable video-folder contracts;
- Remotion 4 rendering with Bun, Zod schemas, manifests, and <=30-second vertical shorts;
- existing multi-startup examples for Jobgrade and Sumvidy.

Telegram support exists in Content Factory but must be disabled and unused for Astrogeek.

## Repository boundary

Astrogeek owns truth about the product; Content Factory owns derived marketing work.

```mermaid
flowchart LR
  A["Astrogeek repo"] -->|"versioned product pack"| C["Content Factory"]
  C --> T["trend runs and ideas"]
  T --> V["Remotion video artifacts"]
  T --> P["post / SEO / creator briefs"]
  V --> H["human approval"]
  P --> H
  H --> D["platform scheduling or manual publish"]
  D --> M["performance metrics"]
  M --> C
```

Astrogeek exports:

```text
marketing/
  product-pack.yaml       # product facts, features, URLs, audience, current status
  claims.yaml             # allowed claims, evidence, caveats, forbidden wording
  brand.yaml              # tokens, tone, typography, logo/asset references
  safety.yaml             # astrology and AI content restrictions
  market-packs/
    en-global.yaml
    es-mx.yaml
    pt-br.yaml
```

Content Factory consumes a pinned commit or release artifact. It must never query production user data or become a runtime dependency of Astrogeek. User stories enter marketing only through an explicit consented, anonymized case-study artifact.

## Astrogeek additions planned in Content Factory

Create these in a clean dedicated branch after reviewing the current dirty worktree:

```text
startups/astrogeek/
  trend-sources.yaml
  trend-keywords.yaml
  watchlists.yaml
  market-sources/
    en-global.yaml
    es-mx.yaml
    pt-br.yaml
content/astrogeek/
  trend-state/
  trend-runs/
  ideas/
  videos/
  posts/
  seo/
  creator-briefs/
```

Bootstrap with the existing CLI, then review living state:

```powershell
bun run cf trendwatch:bootstrap --startup=astrogeek --sources=startups/astrogeek/trend-sources.yaml
bun run cf trends:watch --startup=astrogeek --sources=startups/astrogeek/trend-sources.yaml --no-fetch=true
```

## Reuse versus gaps

| Capability | Current state | Plan |
|---|---|---|
| YouTube/search/Reddit/RSS | existing adapters | configure astrology queries and sources |
| TikTok/Reels account analysis | local-session tools exist | configure watchlists; preserve manual URL fallback |
| Telegram | existing adapter | explicitly disabled for Astrogeek |
| idea scoring/decomposition | exists | add astrology claim/safety risk fields |
| experiment/variant loop | exists | reuse unchanged, tracking retained/activated product cohorts where possible |
| Remotion render | exists | add generic registry and Astrogeek schemas/compositions |
| competitor app reviews | not evident as a first-class adapter | add official App Store/Google Play review/import tool with terms-respecting collection or manual import |
| Pinterest trend discovery | not evident | add source/import adapter or documented manual workflow |
| Google Trends | Google search exists, Trends-specific source not evident | add compliant source/import if it provides incremental value |
| pricing/page changes | not evident | add URL snapshot/diff monitor with claim provenance |
| WhatsApp trend discovery | no safe public trend API assumed | use creator/manual research; do not scrape private messages |
| publishing | intentionally not the core today | add provider-neutral publish manifests/adapters only after review controls are proven |
| performance ingestion | experiment artifact exists | add manual CSV/export connectors before paid platform APIs |

Do not add tools merely because a platform exists. Each adapter must produce the same normalized observation envelope, have fixtures/tests, report source limitations, and degrade without stopping an entire run.

## Trend configuration themes

Initial English queries/watchlists should cover:

- birth chart, rising sign, moon sign, houses, aspects;
- retrograde and current transit questions;
- generic horoscope frustration;
- relationship/compatibility discourse;
- astrology journaling and self-reflection;
- AI astrology trust, accuracy, and privacy;
- competitor names and feature/pricing changes;
- creator formats, hooks, comments, saves, and recurring questions.

Separate market packs add Spanish/Mexican and Brazilian Portuguese keywords, creators, source domains, caveats, and local prohibited claims. Russia and Telegram must be rejected by configuration validation.

## Remotion video system

Add parameterized Astrogeek templates rather than one-off hardcoded videos:

1. `DailyTransitShort` — timely sky fact, personalizable concept, calm CTA.
2. `BigThreeRevealShort` — visual explanation of Sun/Moon/Rising.
3. `GenericVsPersonalShort` — demonstrate why a full chart differs from sun-sign copy.
4. `AstrologyExplainerShort` — one house/aspect/planet concept.
5. `CompatibilityPromptShort` — reflective relationship question, no deterministic score.
6. `ProductDemoShort` — real UI flow with verified product claims.

All templates should:

- use Zod-validated props generated from `data.yaml`;
- be 1080x1920, normally 15-30 seconds, capped at 900 frames at 30fps;
- use `useCurrentFrame`, `interpolate`, `spring`, and `Sequence` for deterministic motion;
- avoid CSS/Tailwind animation timing;
- use licensed/local assets via Remotion’s static asset workflow;
- reserve safe areas for platform UI and burned-in captions;
- show a source/caveat when a time-sensitive or numeric claim is used;
- support locale, text expansion, RTL-not-yet-supported declaration, and per-market CTA;
- render a representative still/frame for visual review before a final batch;
- preserve composition, data, source, commit, and render settings in the manifest.

Before materially designing these visuals, apply Content Factory’s required design review skills plus the Remotion implementation rules.

## Video artifact example

```text
content/astrogeek/videos/mercury-retrograde-not-chaos/
  brief.yaml
  data.yaml
  script.md
  props.json
  render-manifest.yaml
  review.yaml
  metrics.yaml
  renders/
    mercury-retrograde-not-chaos.mp4
```

`data.yaml` should reference the trend observation, approved Astrogeek claim IDs, sources, accessed dates, locale, CTA, and safety result. AI can draft hooks/scripts/variants but cannot invent chart facts, dates, metrics, testimonials, sources, or scientific claims.

## Automation schedule

Example provider-neutral cadence:

| Schedule | Command/workflow | Output | Human gate |
|---|---|---|---|
| daily | collect configured trend sources | normalized run/report | source failure review |
| daily | rank new opportunities and prepare 3-5 briefs | idea YAMLs | founder selects |
| 2-3x weekly | generate scripts/props and render previews | video folders/previews | astrology, claim, visual review |
| weekly | content calendar and experiment review | current plan | founder approves |
| weekly | competitor page/review change scan | evidence diff | founder interprets |
| weekly | import platform metrics | metrics/experiments | winner/loser decision |
| monthly | refresh keywords/creators/market sources | config PR | founder/local editor approves |

Run through systemd timers, cron, CI, or any capable agent invoking the same commands. The schedule definitions and prompts live in Git. Secrets live in the runtime secret store. No n8n.

## Publishing stages

1. **MVP:** manually publish approved artifacts; log URL/time/account.
2. **Assisted:** produce a publish manifest and open the correct scheduler/upload flow.
3. **Automated:** use narrow platform adapters only after credentials, preview, idempotency, scheduled time, disclosure, and rollback/cancel behavior are tested.

Never auto-reply to comments as a human. An agent may cluster comments and draft responses; the founder approves until policy and risk are well understood.

## Cross-repo implementation workstream

When implementation begins:

1. preserve the existing dirty Content Factory changes;
2. create a dedicated branch/worktree;
3. add Astrogeek config and fixtures first;
4. add schema and artifact writer changes together with tests;
5. implement a registry-based renderer instead of extending nested template conditionals indefinitely;
6. build one `AstrologyExplainerShort` vertical slice;
7. visually review frames and final MP4;
8. add market packs and remaining templates only after the first artifact works;
9. document the product-pack import contract and failure behavior;
10. keep all downloaded media, sessions, cookies, and rendered binaries out of Git.
