import { normalizeLongitude, roundDegrees } from "./math";
import { zodiacSigns, type ZodiacSign } from "./contracts";

export function zodiacPosition(longitude: number): {
  sign: ZodiacSign;
  degreeInSign: number;
} {
  const normalized = normalizeLongitude(longitude);
  const signIndex = Math.floor(normalized / 30);
  const sign = zodiacSigns[signIndex];
  if (!sign) {
    throw new Error(`Unable to resolve zodiac sign for longitude ${longitude}`);
  }

  return {
    sign,
    degreeInSign: roundDegrees(normalized - signIndex * 30),
  };
}
