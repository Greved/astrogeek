# 01 — Product, positioning, and lean validation

## Product thesis

Astrogeek is an 18+ personal astrology companion that converts a birth chart and current transits into understandable, contextual, and reflective guidance. It should feel more like a trusted journal companion than a fortune-telling feed.

The market is crowded with generic daily horoscopes, dense professional chart software, psychic marketplaces, and highly branded lifestyle apps. The opening is a transparent product that combines:

- deterministic chart facts;
- clear explanations showing *why* a reading applies;
- memory of the user's goals and prior reflections;
- calm, non-fatalistic language;
- useful daily rituals rather than endless chat;
- visible source/provenance for every generated interpretation.

## Jobs to be done

Primary jobs:

1. Help me understand my natal chart without learning specialist notation.
2. Tell me what is astrologically relevant today and why it relates to me.
3. Let me ask a personal follow-up without receiving a generic AI answer.
4. Help me reflect on a relationship, career theme, or recurring pattern without pretending to predict certainty.
5. Remember my prior reflections so the experience compounds over time.

Not initially in scope:

- live astrologer marketplace;
- psychic calls or paid minutes;
- electional, horary, medical, financial, fertility, or death astrology;
- Vedic calculations and remedies;
- social network or public user-generated readings;
- open-ended “AI life advisor” behavior;
- B2B astrology widgets or white-label APIs.

## Core MVP experience

1. The visitor sees a useful example before sign-up.
2. They enter birth date, exact/approximate time, and place with explicit privacy controls.
3. The engine resolves coordinates/timezone and calculates a versioned chart.
4. The first session reveals Big Three plus one unusually specific insight.
5. Each interpretation includes “Why you see this” with the underlying placement/aspect.
6. The user chooses one current focus such as relationships, work, self-understanding, or wellbeing-as-reflection.
7. They receive one personalized daily transit card and one bounded follow-up question.
8. They can save a reflection, react to usefulness, and schedule an email or WhatsApp reminder.

If birth time is unknown, the product must not pretend house and angle precision. It should provide a reduced-confidence experience based on date/location facts, explain what is omitted, and invite later correction.

## Product ladder

### Free

- natal chart and Big Three;
- limited core interpretations;
- one daily transit summary;
- limited AI follow-up questions;
- save a small number of reflections;
- shareable, privacy-safe cards.

### Plus subscription

- full natal interpretation;
- richer daily/weekly transit guidance;
- question allowance with transparent fair-use limits;
- history, journaling, themes, and saved readings;
- opt-in WhatsApp reminders;
- compatibility and yearly themes at a discount;
- early access to new experiences.

### One-off products

- yearly themes report;
- compatibility reflection report with consent-friendly sharing;
- career-pattern reflection;
- significant-transit deep dive.

Avoid manipulative weekly subscriptions, artificial urgency, “a danger is coming” push notifications, and paywalls that hide cancellation terms.

## Lean experiments before full build

| Risk | Cheapest experiment | Pass signal | Stop/change signal |
|---|---|---|---|
| People want personalized daily guidance | Figma/HTML prototype plus manually generated 7-day sequence | 10 of 20 users open 4+ days | novelty disappears after day 2 |
| Users trust AI interpretation | show facts, explanation, confidence, and alternative wording | >=80% prefer grounded version to opaque text | users cannot distinguish it from generic horoscope |
| People pay | show real Freemius-backed prices and collect a non-charging commitment before the product is ready; run actual checkout only after a working product and Freemius approval | 5+ of first 30 qualified users take the defined purchase-intent action, followed by real purchases in alpha | praise but no purchase intent |
| Journaling improves retention | alternate cohorts with/without reflection loop | meaningful week-2 lift | extra friction without return lift |
| WhatsApp adds value | manual opt-in delivery to 15 users | higher open/return rate without complaints | blocks, opt-outs, or support load |
| Mexico merits localization | Spanish landing page and 30-user concierge cohort | activation >=80% of English and some payment intent | high engagement but no payment at viable price |

## Interview prompts

Ask about behavior, not opinions:

- When did you last use an astrology app, website, creator, or astrologer?
- What caused you to open it, and what did you do afterward?
- Which reading felt specific? What made it believable or useful?
- What caused you to stop using or paying?
- Do you know your birth time? How certain are you?
- Would you rather receive a daily card, ask a question, or read a longer report?
- Show two prototype readings and ask the user to explain what each means.
- Show the real intended paid option during the interview instead of asking hypothetical willingness-to-pay. Do not collect a paid preorder through Freemius unless Freemius explicitly approves it; its current policy normally rejects paid waitlists/pre-launch orders.

## Positioning options

Recommended headline:

> Astrology that shows its work.

Supporting promise:

> Your chart, today’s sky, and personal context—explained clearly, without generic horoscopes or fatalistic predictions.

Avoid “AI astrologer” as the main promise. AI is an enabling layer; the user buys specificity, clarity, continuity, and ritual.

## Solo-founder scope discipline

Maintain one ranked backlog using expected learning or revenue divided by implementation and support cost. A feature is eligible only when it:

- directly improves activation, retention, conversion, safety, or operating leverage;
- can be measured;
- does not create an unsupported 24/7 human service expectation;
- has a clear deletion or rollback path;
- does not require a new platform before product-market evidence exists.
