import { describe, expect, test } from "bun:test";

describe("database client", () => {
  test("rejects non-PostgreSQL connection strings before opening a client", async () => {
    const client = await import("../src/client.ts").catch(() => null);

    expect(client).not.toBeNull();
    if (!client) return;

    expect(() => client.createDatabaseClient("https://database.example.com/astrogeek")).toThrow(
      "DATABASE_URL must use PostgreSQL",
    );
  });
});
