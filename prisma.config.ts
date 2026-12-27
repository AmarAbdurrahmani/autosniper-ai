import { config } from "dotenv";
import { defineConfig } from "prisma/config";

config({ path: [".env.local", ".env"], quiet: true });

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  // `prisma generate` nuk ka nevojë për lidhje, prandaj URL-ja mund të mungojë gjatë instalimit.
  datasource: { url: process.env.DATABASE_URL ?? "" },
});
