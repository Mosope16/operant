// Prisma 7 config — connection URLs live here, not in schema.prisma
import "dotenv/config";
import { defineConfig } from "prisma/config";

const PLACEHOLDER_DATABASE_URL =
  "postgresql://postgres:postgres@localhost:5432/neondb?sslmode=disable";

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
      PLACEHOLDER_DATABASE_URL,
  },
});

