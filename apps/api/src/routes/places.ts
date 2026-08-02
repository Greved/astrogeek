import { Hono } from "hono";

export type PlaceResult = {
  id: string;
  label: string;
  latitude: number;
  longitude: number;
  timeZone: string;
};

export function createPlacesApp(search: (query: string) => Promise<PlaceResult[]>) {
  const app = new Hono();
  app.get("/v1/places", async (context) => {
    const query = context.req.query("q")?.trim() ?? "";
    return context.json({ places: query.length >= 2 ? await search(query) : [] });
  });
  return app;
}
