import { readdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createDatabaseClient } from "../client";
import { applyMigrations, type MigrationDatabase, type MigrationExecutor } from "../migrations";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("DATABASE_URL is required");
}

const migrationsDirectory = resolve(import.meta.dir, "../../migrations");
const filenames = (await readdir(migrationsDirectory))
  .filter((filename) => filename.endsWith(".sql"))
  .sort();
const migrations = await Promise.all(
  filenames.map(async (name) => ({
    name,
    sql: await readFile(resolve(migrationsDirectory, name), "utf8"),
  })),
);

const client = createDatabaseClient(databaseUrl);
const migrationDatabase: MigrationDatabase = {
  async exec(query) {
    await client.sql.unsafe(query);
  },
  async query<T extends Record<string, unknown>>(query: string) {
    const rows = await client.sql.unsafe<T[]>(query);
    return { rows };
  },
  async transaction(callback) {
    await client.sql.begin(async (transaction) => {
      const executor: MigrationExecutor = {
        async exec(query) {
          await transaction.unsafe(query);
        },
        async query<T extends Record<string, unknown>>(query: string) {
          const rows = await transaction.unsafe<T[]>(query);
          return { rows };
        },
      };
      await callback(executor);
    });
  },
};

try {
  await applyMigrations(migrationDatabase, migrations);
  process.stdout.write(`Applied ${migrations.length} Astrogeek migration(s)\n`);
} finally {
  await client.close();
}
