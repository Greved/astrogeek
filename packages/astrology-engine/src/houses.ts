import { MakeTime, SiderealTime, e_tilt } from "astronomy-engine";
import type { HouseCusp } from "./contracts";
import { normalizeLongitude, roundDegrees } from "./math";
import { zodiacPosition } from "./signs";

const MAX_ITERATIONS = 50;
const CONVERGENCE_DEGREES = 0.000001;

function radians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

function degrees(radiansValue: number): number {
  return (radiansValue * 180) / Math.PI;
}

function longitudeToRightAscension(longitude: number, obliquity: number): number {
  const longitudeRadians = radians(longitude);
  const obliquityRadians = radians(obliquity);
  return normalizeLongitude(
    degrees(
      Math.atan2(
        Math.sin(longitudeRadians) * Math.cos(obliquityRadians),
        Math.cos(longitudeRadians),
      ),
    ),
  );
}

function longitudeToDeclination(longitude: number, obliquity: number): number {
  return degrees(Math.asin(Math.sin(radians(obliquity)) * Math.sin(radians(longitude))));
}

function rightAscensionToLongitude(rightAscension: number, obliquity: number): number {
  let longitude = degrees(
    Math.atan2(Math.tan(radians(rightAscension)), Math.cos(radians(obliquity))),
  );
  if (rightAscension > 90 && rightAscension <= 270) longitude += 180;
  return normalizeLongitude(longitude);
}

function calculateIntermediateCusp(
  rightAscensionMidheaven: number,
  obliquity: number,
  latitude: number,
  house: 2 | 3 | 11 | 12,
): number | null {
  const fraction = house === 11 || house === 3 ? 1 / 3 : 2 / 3;
  const isUpper = house === 11 || house === 12;
  const origin = isUpper
    ? rightAscensionMidheaven
    : normalizeLongitude(rightAscensionMidheaven + 180);
  const baseRightAscension = normalizeLongitude(origin + (isUpper ? 1 : -1) * fraction * 90);
  let longitude = rightAscensionToLongitude(baseRightAscension, obliquity);

  for (let iteration = 0; iteration < MAX_ITERATIONS; iteration += 1) {
    const declination = longitudeToDeclination(longitude, obliquity);
    const ascensionalDifferenceArgument =
      Math.tan(radians(declination)) * Math.tan(radians(latitude));
    if (Math.abs(ascensionalDifferenceArgument) >= 1) return null;

    const ascensionalDifference = degrees(Math.asin(ascensionalDifferenceArgument));
    const semiArc = isUpper ? 90 + ascensionalDifference : 90 - ascensionalDifference;
    const rightAscension = longitudeToRightAscension(longitude, obliquity);
    let meridianDistance = normalizeLongitude(
      isUpper ? rightAscension - origin : origin - rightAscension,
    );
    if (meridianDistance > 180) meridianDistance -= 360;

    const error = fraction * semiArc - meridianDistance;
    if (Math.abs(error) < CONVERGENCE_DEGREES) return longitude;
    longitude = normalizeLongitude(longitude + (isUpper ? 1 : -1) * error * 0.8);
  }

  return null;
}

export function calculatePlacidusHouses(
  instant: Date,
  latitude: number,
  longitude: number,
  ascendant: number,
  midheaven: number,
): HouseCusp[] | null {
  const obliquity = e_tilt(MakeTime(instant)).tobl;
  if (Math.abs(latitude) >= 90 - obliquity) return null;

  const rightAscensionMidheaven = normalizeLongitude(SiderealTime(instant) * 15 + longitude);
  const second = calculateIntermediateCusp(rightAscensionMidheaven, obliquity, latitude, 2);
  const third = calculateIntermediateCusp(rightAscensionMidheaven, obliquity, latitude, 3);
  const eleventh = calculateIntermediateCusp(rightAscensionMidheaven, obliquity, latitude, 11);
  const twelfth = calculateIntermediateCusp(rightAscensionMidheaven, obliquity, latitude, 12);
  if (second === null || third === null || eleventh === null || twelfth === null) {
    return null;
  }

  const longitudes = [
    ascendant,
    second,
    third,
    normalizeLongitude(midheaven + 180),
    normalizeLongitude(eleventh + 180),
    normalizeLongitude(twelfth + 180),
    normalizeLongitude(ascendant + 180),
    normalizeLongitude(second + 180),
    normalizeLongitude(third + 180),
    midheaven,
    eleventh,
    twelfth,
  ];

  return longitudes.map((cuspLongitude, index) => houseCusp(index + 1, cuspLongitude));
}

export function calculateWholeSignHouses(ascendantLongitude: number): HouseCusp[] {
  const firstCusp = Math.floor(normalizeLongitude(ascendantLongitude) / 30) * 30;

  return Array.from({ length: 12 }, (_, index) => {
    return houseCusp(index + 1, firstCusp + index * 30);
  });
}

function houseCusp(house: number, cuspLongitude: number): HouseCusp {
  const longitude = roundDegrees(normalizeLongitude(cuspLongitude));
  const zodiac = zodiacPosition(longitude);
  return {
    house,
    longitude,
    sign: zodiac.sign,
    degreeInSign: zodiac.degreeInSign,
  };
}
