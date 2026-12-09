import { sql } from "drizzle-orm";
import * as argon2 from "argon2";
import { db } from "./client";
import {
  permissions,
  paymentStatuses,
  pickupStatuses,
  rolePermissions,
  roles,
  userRoles,
  users,
  wasteTypes,
  billStatuses,
} from "./schema";
import { initialPermissions, initialRoles } from "./seed-data";

async function main() {
  await db.execute(sql`select 1`);

  for (const name of initialRoles) {
    await db.insert(roles).values({ name }).onConflictDoNothing();
  }

  for (const name of initialPermissions) {
    await db.insert(permissions).values({ name }).onConflictDoNothing();
  }

  for (const name of ["Berhasil diangkut", "Tidak ada sampah", "Rumah kosong", "Tertunda", "Gagal"]) {
    await db.insert(pickupStatuses).values({ name }).onConflictDoNothing();
  }

  for (const [name, unit] of [["Plastik", "kg"], ["Kertas", "kg"], ["Logam", "kg"], ["Botol", "buah"]] as const) {
    await db.insert(wasteTypes).values({ name, unit }).onConflictDoNothing();
  }

  for (const [code, name] of [
    ["unpaid", "Belum dibayar"],
    ["paid", "Lunas"],
    ["overdue", "Terlambat"],
    ["cancelled", "Dibatalkan"],
  ] as const) {
    await db.insert(billStatuses).values({ code, name }).onConflictDoNothing();
  }

  for (const [code, name] of [
    ["pending", "Menunggu verifikasi"],
    ["verified", "Terverifikasi"],
    ["rejected", "Ditolak"],
    ["cancelled", "Dibatalkan"],
  ] as const) {
    await db.insert(paymentStatuses).values({ code, name }).onConflictDoNothing();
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

  const accountId = process.env.SUPER_ADMIN_ACCOUNT_ID;
  const password = process.env.SUPER_ADMIN_PASSWORD;
  if (accountId && password) {
    const [existingAdmin] = await db
      .select()
      .from(users)
      .where(sql`${users.accountId} = ${accountId}`);
    if (!existingAdmin) {
      const passwordHash = await argon2.hash(password);
      await db.insert(users).values({
        accountId,
        displayName: "Super Admin",
        passwordHash,
        active: true,
      });
      const [adminUser] = await db
        .select()
        .from(users)
        .where(sql`${users.accountId} = ${accountId}`);
      if (superAdmin && adminUser) {
        await db
          .insert(userRoles)
          .values({ userId: adminUser.id, roleId: superAdmin.id })
          .onConflictDoNothing();
      }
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
