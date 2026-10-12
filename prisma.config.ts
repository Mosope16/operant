// Prisma 7 config — connection URLs live here, not in schema.prisma
import "dotenv/config";
import { defineConfig } from "prisma/config";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";

const DEFAULT_DATABASE_URL_UNPOOLED =
  "postgresql://neondb_owner:npg_wT81KCetsgUi@ep-solitary-haze-b462ko8t.c-6.us-east-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "npx tsx prisma/seed/index.ts",
  },
  datasource: {
    // Direct (unpooled) URL required for migrations (DDL operations via Prisma Migrate)
    url:
      process.env["DATABASE_URL_UNPOOLED"] ??
      process.env["DATABASE_URL"] ??
      DEFAULT_DATABASE_URL_UNPOOLED,
  },
});

