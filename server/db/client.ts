import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL belum dikonfigurasi.");
}

const queryClient = postgres(process.env.DATABASE_URL, {
  max: 10,
  prepare: false,
});

export const db = drizzle(queryClient);

export async function closeDatabaseConnection() {
  await queryClient.end();
}
