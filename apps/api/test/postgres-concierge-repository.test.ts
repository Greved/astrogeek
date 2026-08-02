import { afterEach, describe, expect, test } from "bun:test";
import { PGlite } from "@electric-sql/pglite";
import { calculateNatalChart, hashFacts } from "@astrogeek/astrology-engine";
import { resolve } from "node:path";

let database: PGlite | undefined;

afterEach(async () => {
  await database?.close();
  database = undefined;
});

describe("PostgreSQL concierge repository", () => {
  test("persists idempotent charts/readings and permits equal facts for different owners", async () => {
    const module = await import("../src/postgres-concierge-repository.ts").catch(() => null);
    expect(module).not.toBeNull();
    if (!module) return;

    database = new PGlite();
    await database.exec(
      await Bun.file(
        resolve(import.meta.dir, "../../../packages/database/migrations/0000_phase1.sql"),
      ).text(),
    );
    await database.exec(
      await Bun.file(
        resolve(
          import.meta.dir,
          "../../../packages/database/migrations/0001_chart_facts_index.sql",
        ),
      ).text(),
    );
    await database.exec(`
      insert into users (id, email_normalized, state) values
        ('00000000-0000-4000-8000-000000000001', 'one@example.com', 'active'),
        ('00000000-0000-4000-8000-000000000002', 'two@example.com', 'active');
    `);
    const repository = module.createPostgresConciergeRepository({
      database: {
        query<T extends Record<string, unknown>>(query: string, parameters: unknown[] = []) {
          return database!.query<T>(query, parameters);
        },
      },
      idSource: uuidSource(),
    });
    const input = {
      localDate: "1990-07-01",
      localTime: "12:00",
      timeAccuracy: "exact" as const,
      latitude: 40.7128,
      longitude: -74.006,
      timeZone: "America/New_York",
    };
    const firstProfile = await repository.saveProfile({
      userId: "00000000-0000-4000-8000-000000000001",
      input,
    });
    const secondProfile = await repository.saveProfile({
      userId: "00000000-0000-4000-8000-000000000002",
      input,
    });
    const facts = calculateNatalChart(input);
    const chartInput = {
      userId: firstProfile.userId,
      profileId: firstProfile.id,
      inputHash: hashFacts(input),
      factsHash: hashFacts(facts),
      facts,
    };

    const firstChart = await repository.createOrGetChart(chartInput);
    const repeatedChart = await repository.createOrGetChart(chartInput);
    const equalFactsOtherOwner = await repository.createOrGetChart({
      ...chartInput,
      userId: secondProfile.userId,
      profileId: secondProfile.id,
    });
    const firstDaily = await repository.createOrGetDailyReading({
      userId: firstProfile.userId,
      chartId: firstChart.record.id,
      dailyKey: "2026-08-02",
    });
    const repeatedDaily = await repository.createOrGetDailyReading({
      userId: firstProfile.userId,
      chartId: firstChart.record.id,
      dailyKey: "2026-08-02",
    });

    expect(firstChart.created).toBe(true);
    expect(repeatedChart).toEqual({ record: firstChart.record, created: false });
    expect(equalFactsOtherOwner.created).toBe(true);
    expect(firstDaily.created).toBe(true);
    expect(repeatedDaily).toEqual({ record: firstDaily.record, created: false });
  });
});

function uuidSource() {
  let value = 10;
  return () => `00000000-0000-4000-8000-${String(++value).padStart(12, "0")}`;
}
