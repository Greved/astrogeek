export type TimeAccuracy = "exact" | "approximate" | "unknown";

export type BirthDraft = {
  localDate: string;
  place: string;
  timeAccuracy: TimeAccuracy;
  localTime?: string;
  currentFocus?: "relationships" | "career" | "self" | "reflection";
};

export type ResolvedBirth = BirthDraft & {
  latitude: number;
  longitude: number;
  timeZone: string;
};

export type AlphaApi = {
  resolveBirth(input: BirthDraft): Promise<ResolvedBirth>;
  saveReading(email: string): Promise<void>;
  saveReflection(content: string): Promise<void>;
};

export function createDemoAlphaApi(): AlphaApi {
  return {
    resolveBirth(input) {
      return Promise.resolve({
        ...input,
        latitude: 51.5074,
        longitude: -0.1278,
        timeZone: "Europe/London",
      });
    },
    saveReading() {
      return Promise.resolve();
    },
    saveReflection() {
      return Promise.resolve();
    },
  };
}

export function createHttpAlphaApi(fetcher: typeof fetch = fetch): AlphaApi {
  return {
    async resolveBirth(input) {
      const response = await fetcher(`/api/v1/places?q=${encodeURIComponent(input.place)}`);
      if (!response.ok) throw new Error("We could not confirm that place. Try again.");
      const result = (await response.json()) as {
        places: Array<{
          latitude: number;
          longitude: number;
          timeZone: string;
          label: string;
        }>;
      };
      const place = result.places[0];
      if (!place) throw new Error("We could not confirm that place. Try again.");
      return {
        ...input,
        place: place.label,
        latitude: place.latitude,
        longitude: place.longitude,
        timeZone: place.timeZone,
      };
    },
    async saveReading(email) {
      const response = await fetcher("/api/auth/magic-link", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email,
          ageConfirmed: true,
          termsVersion: "phase1-v1",
          aiDisclosureVersion: "phase1-v1",
        }),
      });
      if (!response.ok) throw new Error("We could not send the magic link. Try again.");
    },
    async saveReflection(content) {
      const response = await fetcher("/api/v1/readings/current/reflections", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ content }),
      });
      if (!response.ok) throw new Error("We could not save the reflection. Try again.");
    },
  };
}
