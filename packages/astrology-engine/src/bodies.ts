import { Body, Ecliptic, GeoVector } from "astronomy-engine";
import { bodyIds, type BodyId, type BodyPosition } from "./contracts";
import { normalizeLongitude, roundDegrees } from "./math";
import { zodiacPosition } from "./signs";

const astronomyBodies: Record<BodyId, Body> = {
  sun: Body.Sun,
  moon: Body.Moon,
  mercury: Body.Mercury,
  venus: Body.Venus,
  mars: Body.Mars,
  jupiter: Body.Jupiter,
  saturn: Body.Saturn,
  uranus: Body.Uranus,
  neptune: Body.Neptune,
  pluto: Body.Pluto,
};

function longitude(body: Body, instant: Date): number {
  return normalizeLongitude(Ecliptic(GeoVector(body, instant, true)).elon);
}

function isRetrograde(bodyId: BodyId, instant: Date): boolean {
  if (bodyId === "sun" || bodyId === "moon") return false;

  const body = astronomyBodies[bodyId];
  const halfDay = 12 * 60 * 60 * 1000;
  const earlier = longitude(body, new Date(instant.getTime() - halfDay));
  const later = longitude(body, new Date(instant.getTime() + halfDay));
  let motion = normalizeLongitude(later - earlier);
  if (motion > 180) motion -= 360;
  return motion < 0;
}

export function calculateBodyPositions(instant: Date): BodyPosition[] {
  return bodyIds.map((bodyId) => {
    const coordinates = Ecliptic(GeoVector(astronomyBodies[bodyId], instant, true));
    const normalizedLongitude = roundDegrees(normalizeLongitude(coordinates.elon));
    const zodiac = zodiacPosition(normalizedLongitude);

    return {
      body: bodyId,
      longitude: normalizedLongitude,
      latitude: roundDegrees(coordinates.elat),
      sign: zodiac.sign,
      degreeInSign: zodiac.degreeInSign,
      retrograde: isRetrograde(bodyId, instant),
    };
  });
}
