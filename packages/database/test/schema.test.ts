import { describe, expect, test } from "bun:test";
import { getTableColumns, getTableName } from "drizzle-orm";

describe("Phase 1 Drizzle schema", () => {
  test("exports every table used by the alpha", async () => {
    const schema = await import("../src/schema/index.ts").catch(() => null);

    expect(schema).not.toBeNull();
    if (!schema) return;

    const tables = [
      schema.auditEvents,
      schema.billingEvents,
      schema.birthProfiles,
      schema.charts,
      schema.consents,
      schema.feedback,
      schema.jobs,
      schema.readings,
      schema.reflections,
      schema.sessions,
      schema.users,
    ];

    expect(tables.map(getTableName).sort()).toEqual([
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

  test("keeps reproducibility and consent fields in typed columns", async () => {
    const schema = await import("../src/schema/index.ts").catch(() => null);

    expect(schema).not.toBeNull();
    if (!schema) return;

    expect(Object.keys(getTableColumns(schema.charts)).sort()).toEqual([
      "birthProfileId",
      "createdAt",
      "engineVersion",
      "factsHash",
      "factsJson",
      "houseSystem",
      "id",
      "inputHash",
      "instantUtc",
      "timeConfidence",
      "zodiac",
    ]);
    const readingColumnNames = Object.keys(getTableColumns(schema.readings));
    expect(readingColumnNames).toContain("chartFactsHash");
    expect(readingColumnNames).toContain("engineVersion");
    expect(readingColumnNames).toContain("knowledgeVersion");
    expect(readingColumnNames).toContain("promptVersion");
    expect(readingColumnNames).toContain("modelRoute");
    expect(readingColumnNames).toContain("safetyResult");

    const consentColumnNames = Object.keys(getTableColumns(schema.consents));
    expect(consentColumnNames).toContain("kind");
    expect(consentColumnNames).toContain("version");
    expect(consentColumnNames).toContain("granted");
    expect(consentColumnNames).toContain("source");
    expect(consentColumnNames).toContain("occurredAt");
  });
});
