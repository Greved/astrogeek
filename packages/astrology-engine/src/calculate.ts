import { calculateAngles } from "./angles";
import { detectMajorAspects } from "./aspects";
import { calculateBodyPositions } from "./bodies";
import type { BirthInput, ChartFacts } from "./contracts";
import { calculatePlacidusHouses, calculateWholeSignHouses } from "./houses";
import { resolveBirthInstant } from "./time";

export const ENGINE_VERSION = "astrogeek-0.1.0+astronomy-engine-2.1.19";

export function calculateNatalChart(
  input: BirthInput,
  options: { houseSystem?: "placidus" | "whole-sign" } = {},
): ChartFacts {
  const resolved = resolveBirthInstant(input);
  const instant = new Date(resolved.instantUtc);
  const bodies = calculateBodyPositions(instant);
  const angles = resolved.hasReliableTime
    ? calculateAngles(instant, input.latitude, input.longitude)
    : [];

  let houseSystem: ChartFacts["houseSystem"] = "none";
  let houses: ChartFacts["houses"] = [];
  if (resolved.hasReliableTime) {
    const requestedHouseSystem = options.houseSystem ?? "placidus";
    const ascendant = angles.find(({ angle }) => angle === "ascendant");
    const midheaven = angles.find(({ angle }) => angle === "midheaven");
    if (!ascendant) throw new Error("Reliable birth time did not produce an Ascendant");
    if (!midheaven) throw new Error("Reliable birth time did not produce a Midheaven");

    if (requestedHouseSystem === "placidus") {
      const placidusHouses = calculatePlacidusHouses(
        instant,
        input.latitude,
        input.longitude,
        ascendant.longitude,
        midheaven.longitude,
      );
      if (placidusHouses) {
        houseSystem = "placidus";
        houses = placidusHouses;
      } else {
        houseSystem = "whole-sign";
        houses = calculateWholeSignHouses(ascendant.longitude);
      }
    } else {
      houseSystem = "whole-sign";
      houses = calculateWholeSignHouses(ascendant.longitude);
    }
  }

  return {
    engineVersion: ENGINE_VERSION,
    zodiac: "tropical",
    houseSystem,
    instantUtc: resolved.instantUtc,
    timeConfidence: resolved.timeConfidence,
    bodies,
    angles,
    houses,
    aspects: detectMajorAspects(bodies),
  };
}
