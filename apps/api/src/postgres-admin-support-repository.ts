import type { AdminSupportRecord, AdminSupportRepository } from "./routes/admin";

type SqlClient = {
  query<T extends Record<string, unknown>>(
    query: string,
    parameters?: unknown[],
  ): Promise<{ rows: T[] }>;
};

type SupportRow = {
  id: string;
  status: AdminSupportRecord["reading"]["status"];
  daily_key: string | Date;
  chart_facts_hash: string;
  engine_version: string;
  knowledge_version: string;
  prompt_version: string;
  model_route: string;
  safety_result: unknown;
  feedback_json: AdminSupportRecord["feedback"] | string;
};

export function createPostgresAdminSupportRepository(database: SqlClient): AdminSupportRepository {
  return {
    async findReadingSupport(readingId) {
      const result = await database.query<SupportRow>(
        `
          select readings.id, readings.status, readings.daily_key,
                 readings.chart_facts_hash, readings.engine_version,
                 readings.knowledge_version, readings.prompt_version,
                 readings.model_route, readings.safety_result,
                 coalesce(
                   json_agg(
                     json_build_object(
                       'usefulness', feedback.usefulness,
                       'reaction', feedback.reaction,
                       'createdAt', feedback.created_at
                     ) order by feedback.created_at
                   ) filter (where feedback.id is not null),
                   '[]'::json
                 ) as feedback_json
          from readings
          left join feedback on feedback.reading_id = readings.id
          where readings.id = $1
          group by readings.id
        `,
        [readingId],
      );
      const row = result.rows[0];
      if (!row) return null;
      return {
        reading: {
          id: row.id,
          status: row.status,
          dailyKey: dateText(row.daily_key),
          chartFactsHash: row.chart_facts_hash,
          engineVersion: row.engine_version,
          knowledgeVersion: row.knowledge_version,
          promptVersion: row.prompt_version,
          modelRoute: row.model_route,
          safetyResult: row.safety_result,
        },
        feedback: jsonValue(row.feedback_json).map((item) => ({
          ...item,
          createdAt: dateTimeText(item.createdAt),
        })),
      };
    },
  };
}

function jsonValue<T>(value: T | string): T {
  return typeof value === "string" ? (JSON.parse(value) as T) : value;
}

function dateText(value: string | Date): string {
  return value instanceof Date ? value.toISOString().slice(0, 10) : value.slice(0, 10);
}

function dateTimeText(value: string | Date): string {
  return value instanceof Date ? value.toISOString() : value;
}
