import { afterEach, describe, expect, test } from "bun:test";
import { PGlite } from "@electric-sql/pglite";
import { resolve } from "node:path";

let database: PGlite | undefined;

afterEach(async () => {
  await database?.close();
  database = undefined;
});

describe("PostgreSQL auth repository", () => {
  test("atomically consumes valid magic links and rejects expired or replayed links", async () => {
    const repositoryModule = await import("../src/postgres-repository.ts").catch(() => null);

    expect(repositoryModule).not.toBeNull();
    if (!repositoryModule) return;

    database = new PGlite();
    const migration = await Bun.file(
      resolve(import.meta.dir, "../../database/migrations/0000_phase1.sql"),
    ).text();
    await database.exec(migration);
    const repository = repositoryModule.createPostgresAuthRepository({
      database: {
        query<T extends Record<string, unknown>>(query: string, parameters: unknown[] = []) {
          return database!.query<T>(query, parameters);
        },
      },
      idSource: () => crypto.randomUUID(),
    });
    const user = await repository.findOrCreateUser("alpha@example.com");
    const validLink = {
      id: crypto.randomUUID(),
      userId: user.id,
      tokenHash: "valid-hash",
      expiresAt: new Date("2026-08-02T12:15:00.000Z"),
      consumedAt: null,
    };
    await repository.saveMagicLink(validLink);
    await repository.saveMagicLink({
      ...validLink,
      id: crypto.randomUUID(),
      tokenHash: "expired-hash",
      expiresAt: new Date("2026-08-02T11:59:59.000Z"),
    });

    const consumed = await repository.consumeMagicLink(
      "valid-hash",
      new Date("2026-08-02T12:00:00.000Z"),
    );

    expect(consumed?.userId).toBe(user.id);
    expect(
      await repository.consumeMagicLink("valid-hash", new Date("2026-08-02T12:00:01.000Z")),
    ).toBeNull();
    expect(
      await repository.consumeMagicLink("expired-hash", new Date("2026-08-02T12:00:00.000Z")),
    ).toBeNull();
  });
});
