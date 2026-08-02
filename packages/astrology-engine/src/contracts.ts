export const bodyIds = [
  "sun",
  "moon",
  "mercury",
  "venus",
  "mars",
  "jupiter",
  "saturn",
  "uranus",
  "neptune",
  "pluto",
] as const;

export type BodyId = (typeof bodyIds)[number];

export const zodiacSigns = [
  "aries",
  "taurus",
  "gemini",
  "cancer",
  "leo",
  "virgo",
  "libra",
  "scorpio",
  "sagittarius",
  "capricorn",
  "aquarius",
  "pisces",
] as const;

export type ZodiacSign = (typeof zodiacSigns)[number];

export type AspectType = "conjunction" | "sextile" | "square" | "trine" | "opposition";

export type AspectFact = {
  firstBody: BodyId;
  secondBody: BodyId;
  type: AspectType;
  exactAngle: number;
  separation: number;
  orb: number;
};

export type TransitAspectFact = {
  transitBody: BodyId;
  natalBody: BodyId;
  type: AspectType;
  exactAngle: number;
  separation: number;
  orb: number;
};

export type RankedTransitAspect = TransitAspectFact & {
  score: number;
};

export type SkyEvent =
  | {
      body: BodyId;
      type: "ingress";
      fromSign: ZodiacSign;
      toSign: ZodiacSign;
    }
  | {
      body: BodyId;
      type: "station";
      retrograde: boolean;
    };

export type BirthInput = {
  localDate: string;
  localTime?: string;
  timeAccuracy: "exact" | "approximate" | "unknown";
  latitude: number;
  longitude: number;
  timeZone: string;
};

export type TimeConfidence = "high" | "medium" | "low";

export type BodyPosition = {
  body: BodyId;
  longitude: number;
  latitude: number;
  sign: ZodiacSign;
  degreeInSign: number;
  retrograde: boolean;
};

export type AnglePosition = {
  angle: "ascendant" | "midheaven";
  longitude: number;
  sign: ZodiacSign;
  degreeInSign: number;
};

export type HouseCusp = {
  house: number;
  longitude: number;
  sign: ZodiacSign;
  degreeInSign: number;
};

export type ChartFacts = {
  engineVersion: string;
  zodiac: "tropical";
  houseSystem: "placidus" | "whole-sign" | "none";
  instantUtc: string;
  timeConfidence: TimeConfidence;
  bodies: BodyPosition[];
  angles: AnglePosition[];
  houses: HouseCusp[];
  aspects: AspectFact[];
};

export type DailyTransits = {
  engineVersion: string;
  instantUtc: string;
  bodies: BodyPosition[];
  events: SkyEvent[];
  rankedAspects: RankedTransitAspect[];
  selected: RankedTransitAspect | null;
};
