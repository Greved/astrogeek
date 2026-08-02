import { calculateNatalChart, hashFacts } from "@astrogeek/astrology-engine";
import { problemDetails } from "@astrogeek/contracts";
import type { Context } from "hono";
import { Hono } from "hono";
import type { ConciergeRepository } from "../concierge-repository";

type ChartsDependencies = {
  repository: ConciergeRepository;
  authenticate: (context: Context) => Promise<string | null>;
};

export function createChartsApp({ repository, authenticate }: ChartsDependencies) {
  const app = new Hono();

  app.post("/v1/profiles/:profileId/charts", async (context) => {
    const userId = await authenticate(context);
    if (!userId)
      return context.json(problemDetails("Authentication required", 401, "invalid_session"), 401);
    const profile = await repository.findProfile(context.req.param("profileId"), userId);
    if (!profile)
      return context.json(problemDetails("Birth profile not found", 404, "not_found"), 404);

    const facts = calculateNatalChart(profile.input);
    const created = await repository.createOrGetChart({
      userId,
      profileId: profile.id,
      inputHash: hashFacts(profile.input),
      factsHash: hashFacts(facts),
      facts,
    });
    const resource = {
      id: created.record.id,
      profileId: created.record.profileId,
      inputHash: created.record.inputHash,
      factsHash: created.record.factsHash,
      engineVersion: facts.engineVersion,
      houseSystem: facts.houseSystem,
      timeConfidence: facts.timeConfidence,
      facts,
    };
    return created.created ? context.json(resource, 201) : context.json(resource, 200);
  });

  return app;
}
