import type { AspectType, BodyId, RankedTransitAspect, TransitAspectFact } from "./contracts";
import { roundDegrees } from "./math";

const aspectWeights: Record<AspectType, number> = {
  conjunction: 42,
  sextile: 20,
  square: 45,
  trine: 30,
  opposition: 50,
};

const transitBodyWeights: Record<BodyId, number> = {
  sun: 8,
  moon: 6,
  mercury: 9,
  venus: 10,
  mars: 20,
  jupiter: 10,
  saturn: 30,
  uranus: 28,
  neptune: 27,
  pluto: 29,
};

const natalBodyWeights: Record<BodyId, number> = {
  sun: 15,
  moon: 12,
  mercury: 7,
  venus: 9,
  mars: 8,
  jupiter: 5,
  saturn: 6,
  uranus: 3,
  neptune: 3,
  pluto: 4,
};

export function rankTransitAspects(aspects: TransitAspectFact[]): RankedTransitAspect[] {
  return aspects
    .map((aspect) => ({
      ...aspect,
      score: roundDegrees(
        aspectWeights[aspect.type] +
          transitBodyWeights[aspect.transitBody] +
          natalBodyWeights[aspect.natalBody] +
          Math.max(0, 10 - aspect.orb),
      ),
    }))
    .sort(
      (first, second) =>
        second.score - first.score ||
        first.transitBody.localeCompare(second.transitBody) ||
        first.natalBody.localeCompare(second.natalBody) ||
        first.type.localeCompare(second.type),
    );
}
