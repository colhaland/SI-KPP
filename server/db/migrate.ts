import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL belum dikonfigurasi.");
  }

  const migrationClient = postgres(process.env.DATABASE_URL, { max: 1 });
  await migrate(drizzle(migrationClient), { migrationsFolder: "./drizzle" });
  await migrationClient.end();
  console.log("Migrasi SI-KPP selesai.");
}

main().catch((error) => {
  console.error("Migrasi SI-KPP gagal.");
  console.error(error instanceof Error ? error.message : "Kesalahan tidak diketahui.");
  process.exit(1);
});
