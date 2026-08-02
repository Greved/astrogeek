import type { GeneratedReadingRecord, ReadingJobRepository } from "./jobs/generate-reading";

type SqlClient = {
  query<T extends Record<string, unknown>>(
    query: string,
    parameters?: unknown[],
  ): Promise<{ rows: T[] }>;
};

type ReadingRow = {
  id: string;
  status: "pending" | "completed" | "failed" | "redirected";
  daily_key: string | Date;
  content_json: GeneratedReadingRecord["content"] | string;
  chart_facts_hash: string;
  engine_version: string;
  knowledge_version: string;
  prompt_version: string;
  model_route: string;
  safety_result: GeneratedReadingRecord["provenance"]["safetyResult"] | string;
};

export function createPostgresReadingJobRepository(database: SqlClient): ReadingJobRepository {
  return {
    async find(readingId) {
      const result = await database.query<ReadingRow>(
        `
          select id, status, daily_key, content_json, chart_facts_hash,
                 engine_version, knowledge_version, prompt_version,
                 model_route, safety_result
          from readings
          where id = $1 and status in ('completed', 'redirected')
        `,
        [readingId],
      );
      return result.rows[0] ? fromRow(result.rows[0]) : null;
    },

    async complete(record) {
      const result = await database.query<{ id: string }>(
        `
          update readings
          set status = $2,
              knowledge_version = $3,
              prompt_version = $4,
              model_route = $5,
              safety_result = $6::jsonb,
              content_json = $7::jsonb,
              completed_at = now()
          where id = $1 and status = 'pending'
          returning id
        `,
        [
          record.id,
          record.status,
          record.provenance.knowledgeVersion,
          record.provenance.promptVersion,
          record.provenance.modelRoute,
          JSON.stringify(record.provenance.safetyResult),
          JSON.stringify(record.content),
        ],
      );
      if (result.rows.length === 1) return;

      const existing = await this.find(record.id);
      if (!existing || stableJson(existing) !== stableJson(record)) {
        throw new Error(`Reading ${record.id} could not be completed idempotently`);
      }
    },
  };
}

function fromRow(row: ReadingRow): GeneratedReadingRecord {
  if (row.status !== "completed" && row.status !== "redirected") {
    throw new Error(`Reading ${row.id} is not terminal`);
  }
  return {
    id: row.id,
    status: row.status,
    dailyKey: dateText(row.daily_key),
    content: jsonValue(row.content_json),
    provenance: {
      chartFactsHash: row.chart_facts_hash,
      engineVersion: row.engine_version,
      knowledgeVersion: row.knowledge_version,
      promptVersion: row.prompt_version,
      modelRoute: row.model_route,
      safetyResult: jsonValue(row.safety_result),
    },
  };
}

function jsonValue<T>(value: T | string): T {
  return typeof value === "string" ? (JSON.parse(value) as T) : value;
}

function dateText(value: string | Date): string {
  return value instanceof Date ? value.toISOString().slice(0, 10) : value.slice(0, 10);
}

function stableJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableJson).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.entries(value)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, child]) => `${JSON.stringify(key)}:${stableJson(child)}`)
      .join(",")}}`;
  }
  return JSON.stringify(value);
}
