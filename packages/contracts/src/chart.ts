import type { ChartFacts } from "@astrogeek/astrology-engine";

export type ChartResource = {
  id: string;
  profileId: string;
  inputHash: string;
  factsHash: string;
  engineVersion: string;
  houseSystem: ChartFacts["houseSystem"];
  timeConfidence: ChartFacts["timeConfidence"];
  facts: ChartFacts;
};
