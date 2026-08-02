import type { AspectFact, AspectType, BodyId } from "./contracts";
import { angularDistance, roundDegrees } from "./math";

const aspectDefinitions: Array<{
  type: AspectType;
  exactAngle: number;
  maximumOrb: number;
}> = [
  { type: "conjunction", exactAngle: 0, maximumOrb: 8 },
  { type: "sextile", exactAngle: 60, maximumOrb: 4 },
  { type: "square", exactAngle: 90, maximumOrb: 6 },
  { type: "trine", exactAngle: 120, maximumOrb: 6 },
  { type: "opposition", exactAngle: 180, maximumOrb: 8 },
];

export function detectMajorAspects(
  bodies: Array<{ body: BodyId; longitude: number }>,
): AspectFact[] {
  const aspects: AspectFact[] = [];

  for (let firstIndex = 0; firstIndex < bodies.length; firstIndex += 1) {
    const first = bodies[firstIndex];
    if (!first) continue;

    for (let secondIndex = firstIndex + 1; secondIndex < bodies.length; secondIndex += 1) {
      const second = bodies[secondIndex];
      if (!second) continue;

      const separation = roundDegrees(angularDistance(first.longitude, second.longitude));
      const definition = aspectDefinitions.find(
        ({ exactAngle, maximumOrb }) => Math.abs(separation - exactAngle) <= maximumOrb,
      );
      if (!definition) continue;

      aspects.push({
        firstBody: first.body,
        secondBody: second.body,
        type: definition.type,
        exactAngle: definition.exactAngle,
        separation,
        orb: roundDegrees(Math.abs(separation - definition.exactAngle)),
      });
    }
  }

  return aspects;
}
