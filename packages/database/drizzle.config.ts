import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/schema/index.ts",
  out: "./migrations",
  dbCredentials: {
    url:
      process.env.DATABASE_URL ??
      "postgresql://astrogeek:local-only-change-me@localhost:56432/astrogeek",
  },
  strict: true,
  verbose: true,
});
