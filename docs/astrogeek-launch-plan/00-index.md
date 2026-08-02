# Astrogeek launch plan

Status: product and architecture design for a solo, bootstrapped founder  
Planning date: 2026-08-02  
Initial product: AI-native, Western-tropical personal astrology companion  
Initial language: English  
Explicit exclusions: Russia and Telegram

## Executive decision

Build Astrogeek as a narrow daily companion, not an astrology marketplace or a generic AI chatbot. A deterministic, zero-license-cost engine calculates every chart fact. AI explains those facts in a warm, personal voice, answers bounded follow-up questions, and creates variations without inventing placements or predictions.

Launch a web-first paid beta using Freemius as the Merchant of Record for web subscriptions and one-off software purchases, then add native mobile after retention is proven. Use WhatsApp as an opt-in reminder and re-engagement surface, not as the core product. Start in English-speaking markets, validate neutral Spanish in Mexico, then expand selectively across Spanish-speaking Latin America and Brazil. Treat India as a large but separate Phase 2 opportunity requiring Vedic astrology, local payments, local pricing, and a different acquisition strategy.

Marketing research and production live in `C:\projects\content-factory`. Astrogeek exports approved product facts and claim rules; Content Factory performs trend watching, idea generation, experiment tracking, and Remotion video production. All automation is Git-, CLI-, JSON/YAML-, and cron-based. There is no n8n dependency.

## Non-negotiable principles

1. Calculations are deterministic; AI never calculates or changes chart facts.
2. Personalized prose is AI-generated only from structured facts and approved interpretation units.
3. No medical, legal, financial, fertility, mortality, or guaranteed-outcome readings.
4. No paid astrology engine or proprietary astrology API in the MVP.
5. Backblaze B2 is the object store; Hetzner is the VPS host.
6. OpenClaw is the first AI runtime behind a provider-neutral adapter, not a hard product dependency.
7. No Telegram product or marketing delivery. No Russian distribution, ads, pricing, storefront listing, or payment targeting.
8. Human review gates exist for canonical astrology content, safety policy, marketing claims, localized launches, and automated publishing.
9. Native apps are earned by web retention, not built merely for distribution parity.
10. Every new cost and feature must pass a lean experiment or an operational necessity test.
11. Freemius is the selected web billing provider, subject to written product/onboarding approval and successful sandbox plus live-mode validation; Astrogeek still owns provider-neutral entitlements.

## Documents

- [01 — Product, positioning, and lean validation](./01-product-and-lean-validation.md)
- [02 — Markets, competitors, and country sequence](./02-markets-and-competitors.md)
- [03 — Legal, policy, safety, and trust](./03-legal-safety-and-trust.md)
- [04 — Astrology engine and personalized content](./04-astrology-engine-and-content.md)
- [05 — TypeScript platform architecture](./05-typescript-platform-architecture.md)
- [06 — AI-native and OpenClaw architecture](./06-ai-native-openclaw.md)
- [07 — Web, mobile, WhatsApp, and UX](./07-channels-and-ux.md)
- [08 — Marketing and distribution](./08-marketing-and-distribution.md)
- [09 — Content Factory, trendwatch, and video automation](./09-content-factory-automation.md)
- [10 — Monetization, economics, and analytics](./10-monetization-and-metrics.md)
- [11 — Phased launch, operating model, and gates](./11-roadmap-and-operations.md)
- [12 — Sources, assumptions, and decision register](./12-sources-and-decisions.md)
- [13 — Freemius billing integration and launch gates](./13-freemius-billing.md)

## One-page launch sequence

| Stage | Product | Audience | Success gate |
|---|---|---|---|
| Discovery | clickable prototype and manually prepared readings | 20-30 English-speaking interviewees | at least 10 repeatedly use the daily concept; 5 attempt to pay |
| Concierge alpha | responsive web, natal chart, daily transit, follow-up question | 30-50 invited users | week-4 retained users >=20%; content usefulness >=4/5 |
| Private beta | accounts, payments, history, journaling, WhatsApp reminders | 200-500 users | D30 paid retention >=45%; AI cost <=15% of net revenue |
| English public | stable web/PWA, SEO engine, creator system, referral loops | US/UK/Canada/Australia plus global English | organic/referral >=35% of new activated users; support sustainable solo |
| Native expansion | Expo iOS/Android shell around proven journeys | best-performing English geographies | web cohort proves D30 retention and native acquisition case |
| Localization | neutral Spanish test in Mexico; then selected LATAM; Brazil separately | localized cohorts | localized activation/retention reaches at least 80% of English baseline |
| India experiment | separate Vedic product track | narrow Indian segment or diaspora | willingness-to-pay and local astrology fit proven before engine expansion |

## First recommendation

Do not begin with a year of platform construction. Spend the first 4-6 weeks validating three promises:

- “I understand myself better after reading this.”
- “This daily guidance feels specific to my chart, not like a generic horoscope.”
- “I return because the product remembers context and helps me reflect.”

Only then scale computation, mobile, localization, and content automation.
