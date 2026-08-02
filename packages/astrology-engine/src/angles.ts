import { MakeTime, SiderealTime, e_tilt } from "astronomy-engine";
import type { AnglePosition } from "./contracts";
import { normalizeLongitude, roundDegrees } from "./math";
import { zodiacPosition } from "./signs";

function radians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

function degrees(radiansValue: number): number {
  return (radiansValue * 180) / Math.PI;
}

export function calculateAngles(
  instant: Date,
  latitude: number,
  longitude: number,
): AnglePosition[] {
  const rightAscensionMidheaven = normalizeLongitude(SiderealTime(instant) * 15 + longitude);
  const obliquity = e_tilt(MakeTime(instant)).tobl;
  const siderealRadians = radians(rightAscensionMidheaven);
  const obliquityRadians = radians(obliquity);
  const latitudeRadians = radians(latitude);

  const ascendant = normalizeLongitude(
    degrees(
      Math.atan2(
        Math.cos(siderealRadians),
        -(
          Math.sin(obliquityRadians) * Math.tan(latitudeRadians) +
          Math.cos(obliquityRadians) * Math.sin(siderealRadians)
        ),
      ),
    ),
  );
  const midheaven = normalizeLongitude(
    degrees(
      Math.atan2(Math.sin(siderealRadians), Math.cos(siderealRadians) * Math.cos(obliquityRadians)),
    ),
  );

  return [anglePosition("ascendant", ascendant), anglePosition("midheaven", midheaven)];
}

function anglePosition(angle: AnglePosition["angle"], longitude: number): AnglePosition {
  const rounded = roundDegrees(longitude);
  const zodiac = zodiacPosition(rounded);
  return {
    angle,
    longitude: rounded,
    sign: zodiac.sign,
    degreeInSign: zodiac.degreeInSign,
  };
}
