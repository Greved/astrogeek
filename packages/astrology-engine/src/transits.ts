import { detectTransitAspects } from "./aspects";
import { calculateBodyPositions } from "./bodies";
import type { BodyPosition, ChartFacts, DailyTransits, SkyEvent } from "./contracts";
import { rankTransitAspects } from "./relevance";

const HALF_DAY_MILLISECONDS = 12 * 60 * 60 * 1000;

export function detectSkyEvents(before: BodyPosition[], after: BodyPosition[]): SkyEvent[] {
  const afterByBody = new Map(after.map((position) => [position.body, position]));
  const events: SkyEvent[] = [];

  for (const earlier of before) {
    const later = afterByBody.get(earlier.body);
    if (!later) continue;

    if (earlier.sign !== later.sign) {
      events.push({
        body: earlier.body,
        type: "ingress",
        fromSign: earlier.sign,
        toSign: later.sign,
      });
    }
    if (earlier.retrograde !== later.retrograde) {
      events.push({
        body: earlier.body,
        type: "station",
        retrograde: later.retrograde,
      });
    }
  }

  return events;
}

export function calculateDailyTransits(chart: ChartFacts, instant: Date): DailyTransits {
  if (Number.isNaN(instant.getTime())) throw new Error("Transit instant must be valid");

  const bodies = calculateBodyPositions(instant);
  const before = calculateBodyPositions(new Date(instant.getTime() - HALF_DAY_MILLISECONDS));
  const after = calculateBodyPositions(new Date(instant.getTime() + HALF_DAY_MILLISECONDS));
  const rankedAspects = rankTransitAspects(detectTransitAspects(bodies, chart.bodies));

  return {
    engineVersion: chart.engineVersion,
    instantUtc: instant.toISOString(),
    bodies,
    events: detectSkyEvents(before, after),
    rankedAspects,
    selected: rankedAspects[0] ?? null,
  };
}
