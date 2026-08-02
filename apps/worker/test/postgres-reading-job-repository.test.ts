import { afterEach, describe, expect, test } from "bun:test";
import { PGlite } from "@electric-sql/pglite";
import type { GeneratedReadingRecord } from "../src/jobs/generate-reading";
import { resolve } from "node:path";

let database: PGlite | undefined;

afterEach(async () => {
  await database?.close();
  database = undefined;
});

describe("PostgreSQL reading job repository", () => {
  test("completes a pending reading once and returns the immutable result", async () => {
    const repositoryModule = await import("../src/postgres-reading-job-repository.ts").catch(
      () => null,
    );
    expect(repositoryModule).not.toBeNull();
    if (!repositoryModule) return;

    database = new PGlite();
    for (const migration of ["0000_phase1.sql", "0002_reading_completion.sql"]) {
      await database.exec(
        await Bun.file(
          resolve(import.meta.dir, `../../../packages/database/migrations/${migration}`),
        ).text(),
      );
    }
    await database.exec(`
      insert into users (id, email_normalized, state)
      values ('00000000-0000-4000-8000-000000000001', 'alpha@example.com', 'active');
      insert into birth_profiles (
        id, user_id, local_date, time_accuracy, latitude, longitude, time_zone
      ) values (
        '00000000-0000-4000-8000-000000000002',
        '00000000-0000-4000-8000-000000000001',
        '1990-01-01', 'unknown', 51.5074, -0.1278, 'Europe/London'
      );
      insert into charts (
        id, birth_profile_id, input_hash, facts_hash, engine_version, facts_json
      ) values (
        '00000000-0000-4000-8000-000000000003',
        '00000000-0000-4000-8000-000000000002',
        'input-hash', 'facts-hash', '1.0.0', '{}'::jsonb
      );
      insert into readings (
        id, user_id, chart_id, reading_type, status, daily_key,
        chart_facts_hash, engine_version, knowledge_version, prompt_version,
        model_route, safety_result, content_json
      ) values (
        '00000000-0000-4000-8000-000000000004',
        '00000000-0000-4000-8000-000000000001',
        '00000000-0000-4000-8000-000000000003',
        'daily', 'pending', '2026-08-02', 'facts-hash', '1.0.0',
        'pending', 'pending', 'pending', '{"status":"pending"}'::jsonb, '{}'::jsonb
      );
    `);
    const repository = repositoryModule.createPostgresReadingJobRepository({
      query<T extends Record<string, unknown>>(query: string, parameters: unknown[] = []) {
        return database!.query<T>(query, parameters);
      },
    });
    const record: GeneratedReadingRecord = {
      id: "00000000-0000-4000-8000-000000000004",
      status: "completed",
      dailyKey: "2026-08-02",
      content: {
        insight: "A grounded insight.",
        evidence: [{ factId: "natal.sun", explanation: "The chart contains it." }],
        reflectionQuestion: "What feels useful?",
        uncertainty: [],
        cta: "Save a reflection",
        followUpChips: ["Explain simply"],
      },
      provenance: {
        chartFactsHash: "facts-hash",
        engineVersion: "1.0.0",
        knowledgeVersion: "knowledge-v1",
        promptVersion: "reading-v1",
        modelRoute: "fake:reading",
        safetyResult: { status: "passed", reasons: [] },
      },
    };

    await repository.complete(record);
    await repository.complete(record);

    expect(await repository.find(record.id)).toEqual(record);
  });
});
