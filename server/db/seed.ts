import { sql } from "drizzle-orm";
import { db } from "./client";
import { permissions, rolePermissions, roles } from "./schema";
import { initialPermissions, initialRoles } from "./seed-data";

async function main() {
  await db.execute(sql`select 1`);

  for (const name of initialRoles) {
    await db.insert(roles).values({ name }).onConflictDoNothing();
  }

  for (const name of initialPermissions) {
    await db.insert(permissions).values({ name }).onConflictDoNothing();
  }

  const [superAdmin] = await db.select().from(roles).where(sql`${roles.name} = ${"Super Admin"}`);
  if (superAdmin) {
    const allPermissions = await db.select().from(permissions);
    for (const permission of allPermissions) {
      await db
        .insert(rolePermissions)
        .values({ roleId: superAdmin.id, permissionId: permission.id })
        .onConflictDoNothing();
    }
  }

  console.log("Seed RBAC SI-KPP selesai.");
  process.exit(0);
}

main().catch((error) => {
  console.error("Seed RBAC SI-KPP gagal.");
  console.error(error instanceof Error ? error.message : "Kesalahan tidak diketahui.");
  process.exit(1);
});
