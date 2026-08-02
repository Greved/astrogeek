import { afterEach, describe, expect, test } from "bun:test";
import { PGlite } from "@electric-sql/pglite";
import { resolve } from "node:path";
import { createPostgresAdminSupportRepository } from "../src/postgres-admin-support-repository";

let database: PGlite | undefined;

afterEach(async () => {
  await database?.close();
  database = undefined;
});

describe("PostgreSQL founder support repository", () => {
  test("selects reproducibility and coarse feedback without ciphertext", async () => {
    database = new PGlite();
    await database.exec(
      await Bun.file(
        resolve(import.meta.dir, "../../../packages/database/migrations/0000_phase1.sql"),
      ).text(),
    );
    await database.exec(`
      insert into users (id, email_normalized, state)
      values ('00000000-0000-4000-8000-000000000001', 'private@example.com', 'active');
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
        'input-hash', 'facts-hash', 'engine-v1', '{}'::jsonb
      );
      insert into readings (
        id, user_id, chart_id, reading_type, status, daily_key,
        chart_facts_hash, engine_version, knowledge_version, prompt_version,
        model_route, safety_result, content_json, completed_at
      ) values (
        '00000000-0000-4000-8000-000000000004',
        '00000000-0000-4000-8000-000000000001',
        '00000000-0000-4000-8000-000000000003',
        'daily', 'completed', '2026-08-02', 'facts-hash', 'engine-v1',
        'knowledge-v1', 'reading-v1', 'fake:reading',
        '{"status":"passed"}'::jsonb, '{"insight":"private prose"}'::jsonb, now()
      );
      insert into feedback (
        id, user_id, reading_id, usefulness, reaction, comment_ciphertext
      ) values (
        '00000000-0000-4000-8000-000000000005',
        '00000000-0000-4000-8000-000000000001',
        '00000000-0000-4000-8000-000000000004', 5, 'helpful', decode('736563726574', 'hex')
      );
      insert into reflections (id, user_id, reading_id, content_ciphertext)
      values (
        '00000000-0000-4000-8000-000000000006',
        '00000000-0000-4000-8000-000000000001',
        '00000000-0000-4000-8000-000000000004', decode('70726976617465', 'hex')
      );
    `);
    const repository = createPostgresAdminSupportRepository({
      query<T extends Record<string, unknown>>(query: string, parameters: unknown[] = []) {
        return database!.query<T>(query, parameters);
      },
    });

    const support = await repository.findReadingSupport("00000000-0000-4000-8000-000000000004");
    const serialized = JSON.stringify(support);

    expect(support?.reading).toMatchObject({
      chartFactsHash: "facts-hash",
      knowledgeVersion: "knowledge-v1",
      safetyResult: { status: "passed" },
    });
    expect(support?.feedback[0]).toMatchObject({ usefulness: 5, reaction: "helpful" });
    expect(serialized).not.toContain("private@example.com");
    expect(serialized).not.toContain("private prose");
    expect(serialized).not.toContain("secret");
  });
});
