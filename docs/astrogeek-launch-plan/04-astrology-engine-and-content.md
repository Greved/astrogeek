# 04 — Astrology engine and personalized content

## Recommendation

Yes, use AI to generate the final personalized explanations—but never ask AI to calculate a chart, infer missing birth facts, or freely invent astrology doctrine. The strongest lean design has three layers:

1. deterministic astronomical and astrology calculations;
2. an owned, versioned interpretation knowledge base;
3. constrained AI composition and conversation.

This delivers personalization without paying for astrology software and keeps errors testable.

## Zero-license-cost deterministic engine

Use the MIT-licensed [Astronomy Engine](https://github.com/cosinekitty/astronomy) JavaScript/TypeScript library for astronomical positions. Its project documents testing against NOVAS/JPL and approximately arcminute-level accuracy. Build an Astrogeek-owned TypeScript astrology layer on top.

MVP calculation scope:

- tropical zodiac;
- geocentric apparent positions for Sun, Moon, Mercury, Venus, Mars, Jupiter, Saturn, Uranus, Neptune, and Pluto;
- Ascendant and Midheaven when birth time is reliable;
- Placidus houses by default, with Whole Sign as a supported alternative/fallback;
- major aspects: conjunction, opposition, trine, square, sextile;
- configurable orbs by body/aspect;
- natal placements, current transits, transit-to-natal aspects;
- retrograde state and basic ingress/station events;
- deterministic daily relevance scoring.

Use the official [IANA time-zone database](https://www.iana.org/time-zones) through a maintained timezone library. Geocoding/place lookup can be cached, but timezone at the historical birth instant must be resolved correctly, including past daylight-saving rules.

Do not use Swiss Ephemeris in the commercial product unless its licensing is separately resolved. Do not replace ephemeris math with an LLM.

## Engine package boundary

`packages/astrology-engine` should be pure and deterministic:

```ts
type BirthInput = {
  localDate: string;
  localTime?: string;
  timeAccuracy: "exact" | "approximate" | "unknown";
  latitude: number;
  longitude: number;
  timeZone: string;
};

type ChartFacts = {
  engineVersion: string;
  zodiac: "tropical";
  houseSystem: "placidus" | "whole-sign" | "none";
  instantUtc: string;
  timeConfidence: "high" | "medium" | "low";
  bodies: BodyPosition[];
  angles: AnglePosition[];
  houses: HouseCusp[];
  aspects: AspectFact[];
};
```

Every generated reading stores the `ChartFacts` hash, engine version, knowledge version, prompt version, model route, and output safety result. Re-generation must not silently overwrite historical provenance.

## Accuracy validation

Before beta:

- create at least 100 golden charts across centuries, hemispheres, polar-adjacent locations, DST boundaries, leap days, and uncertain times;
- compare planetary longitudes to JPL/Astronomy Engine references;
- compare angles/houses against at least two reputable public calculators for permitted manual validation;
- define acceptable tolerances per output;
- property-test longitude normalization, sign boundaries, aspect symmetry, UTC conversions, and unknown-time behavior;
- have a practicing Western astrologer review a diverse chart set for semantic correctness;
- show engine version in internal support tooling so discrepancies are reproducible.

Do not market “NASA-accurate” or similar unless the exact claim is substantiated and approved.

## Interpretation knowledge base

Do not start by scraping astrology websites or copying competitor text. Copyright protects expression even when underlying concepts are old. Modern source material also varies in quality and doctrine.

Create owned atomic interpretation units:

```yaml
id: natal.sun.sign.leo.v1
status: approved
tradition: western-tropical
factPattern:
  body: sun
  sign: leo
themes:
  - creative self-expression
  - visibility and vitality
supports:
  - identity framing
  - reflective questions
prohibitedClaims:
  - guaranteed leadership
  - narcissism diagnosis
editor:
  role: consulting-astrologer
sources:
  - type: public-domain-research
    reference: "..."
reviewedAt: YYYY-MM-DD
```

Content creation process:

1. Define Astrogeek’s interpretive doctrine and style guide with a paid-by-project consulting astrologer/editor.
2. Research public-domain and properly licensed sources for concepts, recording provenance.
3. Use AI to draft atomic variants and counterexamples.
4. Have a qualified human approve canonical units and prohibited interpretations.
5. Evaluate units against chart combinations, cultural bias, gender assumptions, and safety rules.
6. Version and publish them as product code/data.

Public-domain material is research input, not a reason to reproduce archaic prose. License modern text only when commercial, derivative, localization, and model-use rights are explicit.

## Personalized generation pipeline

The worker creates a `ReadingBrief`, not a loose prompt:

```ts
type ReadingBrief = {
  facts: ChartFactRef[];
  interpretationIds: string[];
  currentFocus?: "relationships" | "career" | "self" | "reflection";
  relevantMemory: UserMemoryRef[];
  locale: string;
  readingType: "onboarding" | "daily" | "weekly" | "deep-dive";
  uncertainty: string[];
  prohibitedTopics: string[];
};
```

Generation stages:

1. select relevant deterministic facts;
2. retrieve approved interpretation units;
3. rank conflicts and supporting themes deterministically;
4. generate structured JSON with insight, evidence, reflection question, uncertainty, and CTA;
5. validate schema and fact references;
6. run safety/claim checks;
7. render product copy and “Why this” evidence;
8. collect explicit usefulness feedback.

AI may personalize tone, synthesize multiple factors, explain jargon, localize approved meaning, and create reflection questions. It may not introduce a placement/aspect absent from the brief, predict concrete events, conceal uncertainty, or create new doctrine without editorial review.

## Great UX for AI astrology

- lead with one strong insight, not an essay;
- reveal evidence progressively;
- let users switch between “simple” and “technical” explanations;
- offer 2-3 relevant follow-up chips instead of an empty chat box;
- show uncertainty when birth time is unknown;
- let the user correct profile assumptions and down-rank unhelpful themes;
- use journal memory only with consent and allow per-memory deletion;
- distinguish natal tendency, current transit, and user-supplied context visually;
- never manufacture specificity by restating private details unnecessarily;
- maintain stable language for the same fact while varying synthesis, so the product feels coherent rather than random.

## Editorial staffing for a bootstrapped founder

Do not hire a full content team initially. Budget for a fractional consulting astrologer/editor to define doctrine, review the first 200-400 atomic units, evaluate golden readings, and review localized interpretation changes. AI can multiply this expertise but should not substitute for establishing it.
