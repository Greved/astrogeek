import { afterEach, describe, expect, test } from "bun:test";
import { PGlite } from "@electric-sql/pglite";
import { resolve } from "node:path";

let database: PGlite | undefined;

afterEach(async () => {
  await database?.close();
  database = undefined;
});

describe("Phase 1 database migration", () => {
  test("creates the complete Phase 1 persistence boundary", async () => {
    const migrationFile = Bun.file(resolve(import.meta.dir, "../migrations/0000_phase1.sql"));

    expect(await migrationFile.exists()).toBe(true);

    database = new PGlite();
    await database.exec(await migrationFile.text());

    const result = await database.query<{ table_name: string }>(`
      select table_name
      from information_schema.tables
      where table_schema = 'public'
      order by table_name
    `);

    expect(result.rows.map(({ table_name }) => table_name)).toEqual([
      "audit_events",
      "billing_events",
      "birth_profiles",
      "charts",
      "consents",
      "feedback",
      "jobs",
      "readings",
      "reflections",
      "sessions",
      "users",
    ]);
  });

  test("rejects mutation of stored chart facts", async () => {
    const migrationFile = Bun.file(resolve(import.meta.dir, "../migrations/0000_phase1.sql"));

    expect(await migrationFile.exists()).toBe(true);

    database = new PGlite();
    await database.exec(await migrationFile.text());
    await database.exec(`
      insert into users (id, email_normalized, state)
      values ('00000000-0000-4000-8000-000000000001', 'alpha@example.com', 'active');

      insert into birth_profiles (
        id,
        user_id,
        local_date,
        time_accuracy,
        latitude,
        longitude,
        time_zone,
        current_focus
      ) values (
        '00000000-0000-4000-8000-000000000002',
        '00000000-0000-4000-8000-000000000001',
        '1990-01-01',
        'unknown',
        51.5074,
        -0.1278,
        'Europe/London',
        'self'
      );

      insert into charts (
        id,
        birth_profile_id,
        input_hash,
        facts_hash,
        engine_version,
        facts_json
      ) values (
        '00000000-0000-4000-8000-000000000003',
        '00000000-0000-4000-8000-000000000002',
        'input-hash',
        'facts-hash',
        '1.0.0',
        '{}'::jsonb
      );
    `);

    expect(
      database.exec(`
        update charts
        set engine_version = 'silently-rewritten'
        where id = '00000000-0000-4000-8000-000000000003'
      `),
    ).rejects.toThrow("charts rows are immutable");
  });

  test("applies an unchanged migration batch only once", async () => {
    const migrations = await import("../src/migrations.ts").catch(() => null);

    expect(migrations).not.toBeNull();
    if (!migrations) return;

    database = new PGlite();
    const batch = [
      {
        name: "0000_test.sql",
        sql: "create table migration_probe (id integer primary key);",
      },
    ];

    await migrations.applyMigrations(database, batch);
    await migrations.applyMigrations(database, batch);

    const applied = await database.query<{ migration_count: number }>(`
      select count(*)::integer as migration_count
      from _astrogeek_migrations
    `);

    expect(applied.rows[0]?.migration_count).toBe(1);
  });

  test("rejects an applied migration whose content changed", async () => {
    const migrations = await import("../src/migrations.ts").catch(() => null);

    expect(migrations).not.toBeNull();
    if (!migrations) return;

    database = new PGlite();
    await migrations.applyMigrations(database, [
      {
        name: "0000_test.sql",
        sql: "create table migration_probe (id integer primary key);",
      },
    ]);

    expect(
      migrations.applyMigrations(database, [
        {
          name: "0000_test.sql",
          sql: "create table rewritten_migration (id integer primary key);",
        },
      ]),
    ).rejects.toThrow("Applied migration 0000_test.sql has changed");
  });

  test("uses the database transaction boundary instead of raw pooled begin", async () => {
    const migrations = await import("../src/migrations.ts").catch(() => null);

    expect(migrations).not.toBeNull();
    if (!migrations) return;

    let transactionCalls = 0;
    const transactionExecutor = {
      exec() {
        return Promise.resolve();
      },
      query<T extends Record<string, unknown>>() {
        return Promise.resolve({ rows: [] as T[] });
      },
    };
    const poolSafeDatabase = {
      exec(query: string) {
        if (query === "begin") {
          return Promise.reject(new Error("raw pooled begin is unsafe"));
        }
        return Promise.resolve();
      },
      query<T extends Record<string, unknown>>() {
        return Promise.resolve({ rows: [] as T[] });
      },
      transaction(callback: (database: typeof transactionExecutor) => Promise<void>) {
        transactionCalls += 1;
        return callback(transactionExecutor);
      },
    };

    await migrations.applyMigrations(poolSafeDatabase, [
      { name: "0000_test.sql", sql: "create table migration_probe (id integer);" },
    ]);
    expect(transactionCalls).toBe(1);
  });
});
