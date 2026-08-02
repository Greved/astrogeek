import { sql } from "drizzle-orm";
import {
  date,
  index,
  jsonb,
  pgTable,
  smallint,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { bytea } from "./columns";
import { users } from "./identity";
import { charts } from "./profiles";

export const readings = pgTable(
  "readings",
  {
    id: uuid("id").primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    chartId: uuid("chart_id")
      .notNull()
      .references(() => charts.id, { onDelete: "cascade" }),
    readingType: text("reading_type").notNull(),
    status: text("status").notNull(),
    dailyKey: date("daily_key"),
    chartFactsHash: text("chart_facts_hash").notNull(),
    engineVersion: text("engine_version").notNull(),
    knowledgeVersion: text("knowledge_version").notNull(),
    promptVersion: text("prompt_version").notNull(),
    modelRoute: text("model_route").notNull(),
    safetyResult: jsonb("safety_result").notNull(),
    contentJson: jsonb("content_json").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    completedAt: timestamp("completed_at", { withTimezone: true }),
  },
  (table) => [
    uniqueIndex("readings_one_daily_per_chart_idx")
      .on(table.chartId, table.dailyKey)
      .where(sql`${table.readingType} = 'daily' and ${table.dailyKey} is not null`),
  ],
);

export const feedback = pgTable(
  "feedback",
  {
    id: uuid("id").primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    readingId: uuid("reading_id")
      .notNull()
      .references(() => readings.id, { onDelete: "cascade" }),
    usefulness: smallint("usefulness"),
    reaction: text("reaction"),
    commentCiphertext: bytea("comment_ciphertext"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("feedback_reading_created_idx").on(table.readingId, sql`${table.createdAt} desc`),
  ],
);

export const reflections = pgTable(
  "reflections",
  {
    id: uuid("id").primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    readingId: uuid("reading_id").references(() => readings.id, { onDelete: "set null" }),
    contentCiphertext: bytea("content_ciphertext").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (table) => [index("reflections_user_created_idx").on(table.userId, sql`${table.createdAt} desc`)],
);
