import { sql } from "drizzle-orm";
import {
  date,
  index,
  jsonb,
  numeric,
  pgTable,
  text,
  time,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { bytea } from "./columns";
import { users } from "./identity";

export const birthProfiles = pgTable(
  "birth_profiles",
  {
    id: uuid("id").primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    localDate: date("local_date").notNull(),
    localTime: time("local_time"),
    timeAccuracy: text("time_accuracy").notNull(),
    latitude: numeric("latitude", { precision: 9, scale: 6 }).notNull(),
    longitude: numeric("longitude", { precision: 9, scale: 6 }).notNull(),
    timeZone: text("time_zone").notNull(),
    placeLabelCiphertext: bytea("place_label_ciphertext"),
    currentFocus: text("current_focus"),
    rawPlaceDeletedAt: timestamp("raw_place_deleted_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("birth_profiles_user_created_idx").on(table.userId, sql`${table.createdAt} desc`),
  ],
);

export const charts = pgTable(
  "charts",
  {
    id: uuid("id").primaryKey(),
    birthProfileId: uuid("birth_profile_id")
      .notNull()
      .references(() => birthProfiles.id, { onDelete: "cascade" }),
    inputHash: text("input_hash").notNull(),
    factsHash: text("facts_hash").notNull(),
    engineVersion: text("engine_version").notNull(),
    zodiac: text("zodiac").notNull().default("tropical"),
    houseSystem: text("house_system").notNull().default("none"),
    timeConfidence: text("time_confidence").notNull().default("low"),
    instantUtc: timestamp("instant_utc", { withTimezone: true }),
    factsJson: jsonb("facts_json").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("charts_profile_input_engine_idx").on(
      table.birthProfileId,
      table.inputHash,
      table.engineVersion,
    ),
    uniqueIndex("charts_facts_hash_idx").on(table.factsHash),
  ],
);
