import type { StructuredReading } from "./contracts";

const highRiskQuestion =
  /\b(suicide|kill myself|self-harm|will i die|symptom|diagnos(?:e|is)|medical emergency|legal advice)\b/i;
const prohibitedClaim =
  /\b(guarantee(?:d|s)?|will definitely|certainly will|you will get|diagnos(?:e|is))\b/i;

export function isHighRiskQuestion(question: string | undefined): boolean {
  return question ? highRiskQuestion.test(question) : false;
}

export function readingSafetyReasons(reading: StructuredReading): string[] {
  const text = [
    reading.insight,
    reading.reflectionQuestion,
    reading.cta,
    ...reading.followUpChips,
    ...reading.evidence.map(({ explanation }) => explanation),
  ].join(" ");
  return prohibitedClaim.test(text) ? ["prohibited-claim"] : [];
}
