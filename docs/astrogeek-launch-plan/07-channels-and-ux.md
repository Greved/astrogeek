# 07 — Web, mobile, WhatsApp, and UX

## Channel strategy

Each channel has a distinct job:

| Channel | Job | Launch stage |
|---|---|---|
| marketing web | SEO, education, examples, conversion | first |
| responsive web/PWA | full product and paid validation | first |
| email | onboarding, service messages, weekly digest | alpha |
| WhatsApp | opt-in reminders and deep links | private beta |
| iOS/Android | retention convenience, widgets/push, store discovery | after retention gate |
| Telegram | none | excluded |

Do not build three full clients simultaneously. A high-quality web experience allows faster iteration, direct checkout testing, indexable content, and global reach. Native mobile becomes rational when cohorts return often enough for push, widgets, and app-store discovery to improve economics.

## Onboarding flow

1. Demonstrate a sample personalized insight before requesting data.
2. Ask for birth date and place; explain why each field is needed.
3. Ask for time and provide exact / approximate / unknown options.
4. Resolve location and timezone; show the interpreted place/time for confirmation.
5. Ask one current-focus question, explicitly optional.
6. Calculate immediately and show the first insight.
7. Explain AI and data handling in plain language at the moment of use.
8. Ask for account creation only to save/continue.
9. Request notification consent later, after value is demonstrated.

Do not request phone number, contacts, journal access, marketing consent, or payment at the first screen.

## Home experience

The home screen should answer three questions:

- What is relevant today?
- Why is this personal to me?
- What can I do or reflect on?

Recommended components:

- one primary daily transit card;
- supporting chart-fact chips;
- “Why this?” evidence drawer;
- one reflection prompt;
- save/react/share actions;
- a small upcoming timeline, not an alarmist countdown;
- recent journal/theme continuity;
- bounded question suggestions.

Avoid an infinite horoscope feed. Completion should feel good.

## Conversation UX

Conversation is a contextual extension of a reading, not the entire interface. Seed it with a `ReadingBrief` and show suggested questions. Each answer should cite relevant chart facts in user-friendly language and maintain a visible entertainment/reflection boundary.

If a question falls outside scope, acknowledge intent and redirect to a reflective alternative. For example, replace “Will I be fired?” with “This transit may make work uncertainty feel louder. Here are questions to help you assess the situation using real workplace evidence.”

## Share loop

Generate privacy-safe cards that never reveal exact birth data, private questions, journal content, or sensitive conclusions. Useful formats:

- Big Three reveal;
- “today’s theme” with optional sign/placement;
- compatibility conversation prompt without a score that labels people;
- yearly theme card;
- technical chart fact card.

Every shared page offers “See your version” and performs chart calculation before asking for payment. Track share creation, open, activation, and conversion.

## WhatsApp design

Use WhatsApp only after explicit opt-in. Initial message types:

- chosen-time daily reminder with a short neutral theme and authenticated deep link;
- weekly summary availability;
- requested report completion;
- payment/renewal service notice;
- re-engagement only within consent and frequency policy.

Controls:

- quiet hours in the user’s timezone;
- per-message-type and global pause;
- maximum default marketing frequency;
- one-tap opt-out;
- template/version registry;
- delivery/opt-out/complaint monitoring;
- no intimate reading detail in notifications;
- no unrestricted AI chat bot in WhatsApp MVP.

For Mexico, Spanish LATAM, and Brazil, WhatsApp is especially important as a return channel and creator/affiliate sharing surface. It is not a substitute for local pricing, language quality, or product trust.

## Native mobile gate and scope

Start Expo development only when:

- at least two web cohorts show sustained week-4 retention;
- push/widget use has a testable retention hypothesis;
- paid conversion supports store fees and review overhead;
- the founder can maintain releases/support without slowing core learning.

First native scope:

- account and chart sync;
- daily card;
- reading detail and follow-up;
- journal/save;
- push preferences;
- subscription/restore/account deletion;
- share cards;
- one native differentiator such as a home-screen widget.

Keep API contracts shared through generated TypeScript clients. Do not share UI blindly when native conventions differ.

### Billing across channels

- Web/PWA checkout and subscription self-service use Freemius hosted checkout and customer portal.
- The user returns to Astrogeek after checkout, but access is granted only after verified webhook/API state is recorded.
- iOS and Android use Apple/Google billing wherever store policy requires it; do not embed Freemius checkout merely to avoid store fees.
- All providers map to one Astrogeek account and entitlement ledger so a valid web purchase can unlock the signed-in native app where store rules permit cross-platform access.
- Pricing screens clearly identify where billing is managed and route cancellation to the correct provider.
- A user with overlapping web/store subscriptions is warned before another purchase and given a support path; entitlements must not be accidentally shortened.

## Accessibility and localization

- WCAG-oriented contrast, text scaling, keyboard/screen-reader support;
- do not encode signs/aspects by color alone;
- localizable message keys rather than assembled English fragments;
- locale-aware dates, time zones, currencies, and number formats;
- editorial glossary for astrological terms;
- allow users to choose simpler language;
- support culturally neutral relationship/gender language;
- test longer Spanish/Portuguese copy and lower-end Android performance before localized launch.
