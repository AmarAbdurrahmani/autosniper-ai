import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createClient() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL mungon");
  return new PrismaClient({ adapter: new PrismaPg({ connectionString, max: 5 }) });
}

/** Krijohet vetëm kur përdoret, që build-i të mos kërkojë databazë. */
export function db(): PrismaClient {
  return (globalForPrisma.prisma ??= createClient());
}
