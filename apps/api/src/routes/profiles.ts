import { createBirthProfileSchema, problemDetails } from "@astrogeek/contracts";
import type { Context } from "hono";
import { Hono } from "hono";
import type { ConciergeRepository } from "../concierge-repository";

export function createProfilesApp(dependencies: {
  repository: ConciergeRepository;
  authenticate: (context: Context) => Promise<string | null>;
}) {
  const app = new Hono();
  app.post("/v1/profiles", async (context) => {
    const userId = await dependencies.authenticate(context);
    if (!userId)
      return context.json(problemDetails("Authentication required", 401, "invalid_session"), 401);
    const input = createBirthProfileSchema.safeParse(await context.req.json().catch(() => null));
    if (!input.success)
      return context.json(problemDetails("Invalid birth profile", 400, "invalid_request"), 400);
    const birth = input.data.birth;
    const profile = await dependencies.repository.saveProfile({
      userId,
      input: {
        localDate: birth.localDate,
        timeAccuracy: birth.timeAccuracy,
        latitude: birth.latitude,
        longitude: birth.longitude,
        timeZone: birth.timeZone,
        ...(birth.localTime ? { localTime: birth.localTime } : {}),
      },
      ...(input.data.currentFocus ? { currentFocus: input.data.currentFocus } : {}),
    });
    return context.json({ id: profile.id, birth: profile.input, confirmed: true }, 201);
  });
  return app;
}
