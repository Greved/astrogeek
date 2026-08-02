# 12 — Sources, assumptions, and decision register

## Research date and method

Sources below were consulted during planning and should be rechecked at the relevant launch gate. Laws, platform policies, prices, product features, and private-company estimates change. Prefer primary sources; secondary sources are used for private-company financial/scale reporting where primary filings are unavailable.

## Market and competitor sources

- Economic Times, [Astrotalk FY25 revenue surged 81% to ₹1,176 crore](https://m.economictimes.com/tech/startups/online-astrology-service-astrotalks-fy25-revenue-surges-81-to-rs-1176-crore/amp_articleshow/127691241.cms).
- TechCrunch, [India app downloads and spending context for 2025](https://techcrunch.com/2026/01/21/indias-app-downloads-rebounded-to-25-5-billion-in-2025-fueled-by-ai-assistants-and-microdrama-boom/).
- Government of India PIB, [UPI crossed 20 billion monthly transactions in 2025](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2257087&lang=2&reg=48).
- DataReportal, [Digital 2025: Mexico](https://datareportal.com/reports/digital-2025-mexico).
- Co–Star, [official FAQ covering freemium/a-la-carte model](https://www.costarastrology.com/faq/).
- Inc., [CHANI company profile with estimated revenue and download scale](https://www.inc.com/gabrielle-bienasz/how-this-company-uses-astrology-to-make-business-decisions/91254002).
- Apple App Store, [TimePassages listing](https://apps.apple.com/us/app/timepassages-astrology/id488946918).
- AP/Pew reporting, [US use of astrology/tarot/fortune telling](https://apnews.com/article/41a815371e107ddef503910eaa9d8378).

## Legal and policy sources

- European Commission, [AI Act Article 50 transparency guidelines](https://digital-strategy.ec.europa.eu/en/library/guidelines-transparency-obligations-providers-and-deployers-ai-systems).
- Apple, [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/).
- US FTC, [Negative Option Rule resources](https://www.ftc.gov/legal-library/browse/rules/negative-option-rule).
- Office of the Privacy Commissioner of Canada, [2026 findings involving OpenAI and meaningful consent](https://www.priv.gc.ca/en/opc-actions-and-decisions/investigations/investigations-into-businesses/2026/pipeda-2026-002/).
- Mexico Chamber of Deputies, [Federal data-protection law references](https://www.diputados.gob.mx/LeyesBiblio/ref/lfpdppp.htm).
- Mexico legal order, [Federal Consumer Protection Law](https://www.ordenjuridico.gob.mx/Documentos/Federal/html/wo12974.html).
- Meta, [business messaging controls and template context for WhatsApp](https://about.fb.com/news/2025/04/ways-to-manage-your-businesses-chats-on-whatsapp/).
- ConsultantPlus, [report on Russian draft restrictions concerning occult-service advertising](https://www.consultant.ru/law/hotdocs/89049.html).
- Rossiyskaya Gazeta, [2026 reporting that the Russian restriction proposal had stalled](https://rg.ru/2026/01/29/patriarh-kirill-udivilsia-buksovke-ogranicheniia-reklamy-okkultnyh-uslug.html).

The Russian sources do not support stating that all astrology is currently blanket-illegal. Astrogeek nevertheless treats Russia as an explicit no-distribution market because the founder chose that conservative business boundary.

## Technology sources

- Astronomy Engine, [MIT-licensed multi-language astronomy library](https://github.com/cosinekitty/astronomy).
- IANA, [Time Zone Database](https://www.iana.org/time-zones).
- Backblaze, [B2 S3-compatible API documentation](https://www.backblaze.com/docs/en/cloud-storage-call-the-s3-compatible-api).
- Hetzner, [cloud product information and live pricing](https://www.hetzner.com/cloud/).
- Freemius, [SaaS integration guide](https://freemius.com/help/documentation/saas/saas-integration/).
- Freemius, [checkout features and supported payment methods](https://freemius.com/help/documentation/checkout/).
- Freemius, [events, webhook types, and `x-signature` verification](https://freemius.com/help/documentation/saas/events-webhooks/).
- Freemius, [Merchant-of-Record pricing](https://freemius.com/help/documentation/getting-started/our-pricing/).
- Freemius, [supported buyer and maker countries](https://freemius.com/help/documentation/selling-with-freemius/supported-countries/).
- Freemius, [supported currencies](https://freemius.com/help/documentation/selling-with-freemius/multi-currency/).
- Freemius, [allowed and prohibited product policy](https://freemius.com/help/documentation/selling-with-freemius/allowed-prohibited-products/).
- Freemius, [recommended SaaS/app refund policy](https://freemius.com/help/documentation/saas/setup-refund-policy/).

## Live repository evidence used

### `C:\projects\sumvidy`

The reviewed service demonstrates a practical solo-founder TypeScript pattern: Bun monorepo, Hono API, PostgreSQL/Drizzle, pg-boss worker, Zod contracts, a private OpenAI-compatible OpenClaw adapter, PostHog, shared prompts/packages, and Docker-based deployment. Astrogeek adopts the structural pattern but keeps astrology calculation and product domains independent.

### `C:\projects\content-factory`

The reviewed repository already contains a Git-backed multi-startup content workflow, trend source adapters, local-session TikTok/Reels tools, normalized artifacts, experiment tracking, Bun/TypeScript CLI, and Remotion compositions/rendering. The Astrogeek plan extends this repository instead of rebuilding it. Its current worktree contains unrelated/uncommitted user work; implementation must preserve it and use a dedicated branch/worktree.

## Decision register

| Decision | Status | Rationale | Revisit trigger |
|---|---|---|---|
| personal companion, not marketplace | locked for MVP | best recurring product/AI fit and solo scope | interviews strongly prefer human consultations |
| English first | locked | fastest coherent global validation | a funded/partnered local market opportunity |
| Western tropical first | locked | coherent engine/content scope | paid India/diaspora prototype passes |
| India Phase 2 Vedic track | accepted hypothesis | huge demand but different product and ARPU | evidence from paid prototype |
| Mexico first Spanish test | accepted | reach, WhatsApp/social fit, Spanish-US adjacency | acquisition/payment evidence favors another country |
| Brazil separate Portuguese wave | accepted | high potential but distinct language/payment/creative | local partner changes timing |
| Russia excluded | locked | founder risk decision | explicit founder plus legal review changes it |
| Telegram excluded | locked | weak fit after Russia exclusion; avoid channel sprawl | explicit new market evidence and founder decision |
| WhatsApp retained, bounded | locked for beta experiment | strong return/share fit in chosen markets | policy/complaint/economic failure |
| Backblaze B2 | locked | S3-compatible, lean object storage | reliability/compliance/cost failure |
| Hetzner VPS | locked | cost-effective, founder-controlled deployment | residency, operational, or scaling need |
| no paid astrology software/API | locked MVP | lean economics and ownership | independent accuracy or time-to-market failure |
| Astronomy Engine + owned TS layer | recommended | MIT, TypeScript-friendly, deterministic/testable | golden validation fails |
| AI generates final personalized prose | locked with constraints | personalization and content leverage | quality/safety economics fail |
| OpenClaw first, provider-neutral | locked | AI-native reuse without provider lock-in | service quality/security failure |
| no n8n | locked | Git/CLI/cron portability for any agent | none expected; tool contracts remain portable |
| Content Factory owns marketing production | locked | substantial tooling already exists | cross-repo contract becomes costly or unreliable |
| Remotion for automated video | locked | existing pipeline and deterministic templates | platform format changes, while preserving artifact approach |
| web before native | locked | faster, cheaper validation | unusually strong store-only demand evidence |
| Freemius for web subscriptions | locked, conditional on approval | no fixed platform fee, SaaS MoR, hosted checkout, tax handling, dunning, portal, API/webhooks | Freemius rejection, payout failure, material policy/fee change, or proven local-payment conversion failure |
| provider-neutral entitlement ledger | locked | prevents Freemius IDs/statuses from becoming product authorization and permits native-store purchases | none expected |
| app-store billing for native | locked where required | Freemius hosted checkout does not override current Apple/Google rules | documented platform entitlement changes |

## Open decisions before paid beta

- legal entity, tax residence, Freemius KYC/product acceptance, and verified payout eligibility;
- Freemius product/plan/pricing structure, exact contract/fees/reserves, refund policy, and sandbox/live IDs;
- Mexico/Brazil/India payment-localization roadmap given Freemius’s currently documented currencies and methods;
- exact English beta prices and allowances;
- geocoding/place provider and commercial terms;
- initial AI models/routes behind OpenClaw;
- data-hosting/transfer posture for EU/UK launch;
- consulting astrologer/editor and doctrine guide;
- brand identity and accessible visual system;
- whether Placidus implementation meets validation or Whole Sign ships first;
- notification vendor and WhatsApp Business solution;
- error monitoring/email vendor;
- native build timing based on cohorts;
- country-specific counsel sequence.

## Evidence maintenance rule

For every important numeric, competitor, market, legal, or platform claim, store:

- exact claim and approved wording;
- source name and direct URL;
- access/review date;
- geography, currency, period, and caveat where relevant;
- whether it is primary, reported, or estimated;
- owner and next review date;
- affected product/content artifacts.

Content Factory must reject numeric or time-sensitive content that lacks this record. AI is allowed to summarize evidence; it is not allowed to create evidence.
