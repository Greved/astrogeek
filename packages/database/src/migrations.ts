import { createHash } from "node:crypto";

export type Migration = {
  name: string;
  sql: string;
};

export type MigrationExecutor = {
  exec(query: string): Promise<unknown>;
  query<T extends Record<string, unknown>>(query: string): Promise<{ rows: T[] }>;
};

export type MigrationDatabase = MigrationExecutor & {
  transaction(callback: (database: MigrationExecutor) => Promise<void>): Promise<void>;
};

function quoteLiteral(value: string): string {
  return `'${value.replaceAll("'", "''")}'`;
}

function contentHash(sql: string): string {
  return createHash("sha256").update(sql).digest("hex");
}

export async function applyMigrations(
  database: MigrationDatabase,
  migrations: readonly Migration[],
): Promise<void> {
  await database.exec(`
    create table if not exists _astrogeek_migrations (
      name text primary key,
      content_hash text not null,
      applied_at timestamptz not null default now()
    )
  `);

  for (const migration of [...migrations].sort((left, right) =>
    left.name.localeCompare(right.name),
  )) {
    const name = quoteLiteral(migration.name);
    const hash = contentHash(migration.sql);
    const existing = await database.query<{ content_hash: string }>(`
      select content_hash
      from _astrogeek_migrations
      where name = ${name}
    `);

    const applied = existing.rows[0];
    if (applied) {
      if (applied.content_hash !== hash) {
        throw new Error(`Applied migration ${migration.name} has changed`);
      }
      continue;
    }

    await database.transaction(async (transaction) => {
      await transaction.exec(migration.sql);
      await transaction.exec(`
        insert into _astrogeek_migrations (name, content_hash)
        values (${name}, ${quoteLiteral(hash)})
      `);
    });
  }
}
