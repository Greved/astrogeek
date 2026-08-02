import type { BirthInput, ChartFacts } from "@astrogeek/astrology-engine";
import type { StructuredReading } from "@astrogeek/ai-orchestration";
import type {
  ChartRecord,
  ConciergeRepository,
  FeedbackRecord,
  ProfileRecord,
  ReadingRecord,
} from "./concierge-repository";

type ConciergeSql = {
  query<T extends Record<string, unknown>>(
    query: string,
    parameters?: unknown[],
  ): Promise<{ rows: T[] }>;
};

type Dependencies = {
  database: ConciergeSql;
  idSource?: () => string;
};

type ProfileRow = {
  id: string;
  user_id: string;
  local_date: string | Date;
  local_time: string | null;
  time_accuracy: BirthInput["timeAccuracy"];
  latitude: string | number;
  longitude: string | number;
  time_zone: string;
  current_focus: ProfileRecord["currentFocus"] | null;
};

type ChartRow = {
  id: string;
  user_id: string;
  birth_profile_id: string;
  input_hash: string;
  facts_hash: string;
  facts_json: ChartFacts | string;
};

type ReadingRow = {
  id: string;
  user_id: string;
  chart_id: string;
  daily_key: string | Date;
  status: ReadingRecord["status"];
  chart_facts_hash: string;
  engine_version: string;
  knowledge_version: string;
  prompt_version: string;
  model_route: string;
  safety_result: unknown;
  content_json: StructuredReading | string;
};

export function createPostgresConciergeRepository({
  database,
  idSource = () => crypto.randomUUID(),
}: Dependencies): ConciergeRepository {
  return {
    async saveProfile(input) {
      const id = idSource();
      await database.query(
        `
          insert into birth_profiles (
            id, user_id, local_date, local_time, time_accuracy,
            latitude, longitude, time_zone, current_focus
          ) values ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        `,
        [
          id,
          input.userId,
          input.input.localDate,
          input.input.localTime ?? null,
          input.input.timeAccuracy,
          input.input.latitude,
          input.input.longitude,
          input.input.timeZone,
          input.currentFocus ?? null,
        ],
      );
      return { id, ...input };
    },

    async findProfile(id, userId) {
      const result = await database.query<ProfileRow>(
        `
          select id, user_id, local_date, local_time, time_accuracy,
                 latitude, longitude, time_zone, current_focus
          from birth_profiles where id = $1 and user_id = $2
        `,
        [id, userId],
      );
      return result.rows[0] ? profileFromRow(result.rows[0]) : null;
    },

    async createOrGetChart(input) {
      const id = idSource();
      const inserted = await database.query<{ id: string }>(
        `
          insert into charts (
            id, birth_profile_id, input_hash, facts_hash, engine_version,
            zodiac, house_system, time_confidence, instant_utc, facts_json
          ) values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb)
          on conflict (birth_profile_id, input_hash, engine_version) do nothing
          returning id
        `,
        [
          id,
          input.profileId,
          input.inputHash,
          input.factsHash,
          input.facts.engineVersion,
          input.facts.zodiac,
          input.facts.houseSystem,
          input.facts.timeConfidence,
          input.facts.instantUtc,
          JSON.stringify(input.facts),
        ],
      );
      const result = await database.query<ChartRow>(
        `
          select charts.id, birth_profiles.user_id, charts.birth_profile_id,
                 charts.input_hash, charts.facts_hash, charts.facts_json
          from charts
          join birth_profiles on birth_profiles.id = charts.birth_profile_id
          where charts.birth_profile_id = $1
            and charts.input_hash = $2
            and charts.engine_version = $3
        `,
        [input.profileId, input.inputHash, input.facts.engineVersion],
      );
      const row = result.rows[0];
      if (!row) throw new Error("Failed to load or create chart");
      return { record: chartFromRow(row), created: inserted.rows.length === 1 };
    },

    async findChart(id, userId) {
      const result = await database.query<ChartRow>(
        `
          select charts.id, birth_profiles.user_id, charts.birth_profile_id,
                 charts.input_hash, charts.facts_hash, charts.facts_json
          from charts
          join birth_profiles on birth_profiles.id = charts.birth_profile_id
          where charts.id = $1 and birth_profiles.user_id = $2
        `,
        [id, userId],
      );
      return result.rows[0] ? chartFromRow(result.rows[0]) : null;
    },

    async createOrGetDailyReading(input) {
      const chart = await this.findChart(input.chartId, input.userId);
      if (!chart) throw new Error("Cannot create a reading for an inaccessible chart");
      const id = idSource();
      const inserted = await database.query<{ id: string }>(
        `
          insert into readings (
            id, user_id, chart_id, reading_type, status, daily_key,
            chart_facts_hash, engine_version, knowledge_version,
            prompt_version, model_route, safety_result, content_json
          ) values ($1, $2, $3, 'daily', 'pending', $4, $5, $6,
                    'pending', 'pending', 'pending', '{"status":"pending"}'::jsonb, '{}'::jsonb)
          on conflict (chart_id, daily_key) where reading_type = 'daily' and daily_key is not null
          do nothing
          returning id
        `,
        [
          id,
          input.userId,
          input.chartId,
          input.dailyKey,
          chart.factsHash,
          chart.facts.engineVersion,
        ],
      );
      const result = await database.query<ReadingRow>(
        `
          select id, user_id, chart_id, daily_key, status, chart_facts_hash,
                 engine_version, knowledge_version, prompt_version, model_route,
                 safety_result, content_json
          from readings where chart_id = $1 and daily_key = $2 and reading_type = 'daily'
        `,
        [input.chartId, input.dailyKey],
      );
      const row = result.rows[0];
      if (!row) throw new Error("Failed to load or create daily reading");
      return { record: readingFromRow(row), created: inserted.rows.length === 1 };
    },

    async findReading(id, userId) {
      const result = await database.query<ReadingRow>(
        `
          select id, user_id, chart_id, daily_key, status, chart_facts_hash,
                 engine_version, knowledge_version, prompt_version, model_route,
                 safety_result, content_json
          from readings where id = $1 and user_id = $2
        `,
        [id, userId],
      );
      return result.rows[0] ? readingFromRow(result.rows[0]) : null;
    },

    async saveFeedback(input) {
      const id = idSource();
      await database.query(
        `
          insert into feedback (
            id, user_id, reading_id, usefulness, reaction, comment_ciphertext
          ) values ($1, $2, $3, $4, $5, $6)
        `,
        [
          id,
          input.userId,
          input.readingId,
          input.usefulness ?? null,
          input.reaction ?? null,
          input.commentCiphertext ?? null,
        ],
      );
      return { id, ...input } satisfies FeedbackRecord;
    },
  } satisfies ConciergeRepository;
}

function profileFromRow(row: ProfileRow): ProfileRecord {
  return {
    id: row.id,
    userId: row.user_id,
    input: {
      localDate: dateText(row.local_date),
      timeAccuracy: row.time_accuracy,
      latitude: Number(row.latitude),
      longitude: Number(row.longitude),
      timeZone: row.time_zone,
      ...(row.local_time ? { localTime: row.local_time.slice(0, 5) } : {}),
    },
    ...(row.current_focus ? { currentFocus: row.current_focus } : {}),
  };
}

function chartFromRow(row: ChartRow): ChartRecord {
  return {
    id: row.id,
    userId: row.user_id,
    profileId: row.birth_profile_id,
    inputHash: row.input_hash,
    factsHash: row.facts_hash,
    facts: jsonValue<ChartFacts>(row.facts_json),
  };
}

function readingFromRow(row: ReadingRow): ReadingRecord {
  const completed = row.status === "completed";
  return {
    id: row.id,
    userId: row.user_id,
    chartId: row.chart_id,
    dailyKey: dateText(row.daily_key),
    status: row.status,
    content: completed ? jsonValue<StructuredReading>(row.content_json) : null,
    provenance: completed
      ? {
          chartFactsHash: row.chart_facts_hash,
          engineVersion: row.engine_version,
          knowledgeVersion: row.knowledge_version,
          promptVersion: row.prompt_version,
          modelRoute: row.model_route,
          safetyResult: row.safety_result,
        }
      : null,
  };
}

function jsonValue<T>(value: T | string): T {
  return typeof value === "string" ? (JSON.parse(value) as T) : value;
}

function dateText(value: string | Date): string {
  return value instanceof Date ? value.toISOString().slice(0, 10) : value.slice(0, 10);
}
