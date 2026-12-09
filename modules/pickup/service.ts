import { and, asc, desc, eq, sql } from "drizzle-orm";
import { db } from "../../server/db/client";
import {
  auditLogs,
  customers,
  households,
  members,
  pickupStatuses,
  pickups,
  users,
} from "../../server/db/schema";
import type { CreatePickupInput } from "./schema";

export type PickupResult =
  | { ok: true; data: { pickupId: string; changed: boolean } }
  | { ok: false; error: { code: string; message: string } };

export async function getPickupStatuses() {
  return db
    .select({ id: pickupStatuses.id, name: pickupStatuses.name })
    .from(pickupStatuses)
    .where(eq(pickupStatuses.active, true))
    .orderBy(asc(pickupStatuses.name));
}

export async function getOfficerPickups(officerId: string) {
  return db
    .select({
      id: pickups.id,
      customerCode: pickups.customerCodeSnapshot,
      memberName: pickups.memberNameSnapshot,
      statusName: pickups.statusNameSnapshot,
      note: pickups.note,
      occurredAt: pickups.occurredAt,
    })
    .from(pickups)
    .where(eq(pickups.officerId, officerId))
    .orderBy(desc(pickups.occurredAt))
    .limit(25);
}

export async function getMemberPickups(userId: string) {
  const [member] = await db
    .select({ id: members.id })
    .from(members)
    .where(eq(members.userId, userId))
    .limit(1);
  if (!member) return [];
  const [customer] = await db
    .select({ id: customers.id })
    .from(customers)
    .where(eq(customers.memberId, member.id))
    .limit(1);
  if (!customer) return [];
  return db
    .select({
      id: pickups.id,
      statusName: pickups.statusNameSnapshot,
      note: pickups.note,
      occurredAt: pickups.occurredAt,
    })
    .from(pickups)
    .where(eq(pickups.customerId, customer.id))
    .orderBy(desc(pickups.occurredAt))
    .limit(25);
}

export async function createPickup(
  input: CreatePickupInput,
  officerId: string,
): Promise<PickupResult> {
  return db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${input.idempotencyKey}))`);
    const [existing] = await tx
      .select({ id: pickups.id })
      .from(pickups)
      .where(eq(pickups.idempotencyKey, input.idempotencyKey))
      .limit(1);
    if (existing) return { ok: true, data: { pickupId: existing.id, changed: false } };

    const [status] = await tx
      .select({ id: pickupStatuses.id, name: pickupStatuses.name })
      .from(pickupStatuses)
      .where(and(eq(pickupStatuses.id, input.statusId), eq(pickupStatuses.active, true)))
      .limit(1);
    if (!status) {
      return { ok: false, error: { code: "INVALID_STATUS", message: "Status pengangkutan tidak valid atau tidak aktif." } };
    }

    const [customer] = await tx
      .select({
        id: customers.id,
        customerCode: customers.customerCode,
        memberId: members.id,
        memberName: members.displayName,
        address: households.address,
        active: customers.active,
      })
      .from(customers)
      .innerJoin(members, eq(members.id, customers.memberId))
      .innerJoin(households, eq(households.id, customers.householdId))
      .where(eq(customers.customerCode, input.customerCode))
      .limit(1);
    if (!customer) {
      return { ok: false, error: { code: "CUSTOMER_NOT_FOUND", message: "Kode pelanggan tidak ditemukan." } };
    }
    if (!customer.active) {
      return { ok: false, error: { code: "CUSTOMER_INACTIVE", message: "Pelanggan tidak aktif." } };
    }

    const [officer] = await tx
      .select({ id: users.id, active: users.active })
      .from(users)
      .where(eq(users.id, officerId))
      .limit(1);
    if (!officer?.active) {
      return { ok: false, error: { code: "OFFICER_INACTIVE", message: "Petugas tidak aktif." } };
    }

    const occurredAt = new Date();
    const [pickup] = await tx
      .insert(pickups)
      .values({
        idempotencyKey: input.idempotencyKey,
        customerId: customer.id,
        officerId,
        statusId: status.id,
        customerCodeSnapshot: customer.customerCode,
        memberNameSnapshot: customer.memberName,
        addressSnapshot: customer.address,
        statusNameSnapshot: status.name,
        note: input.note || null,
        occurredAt,
        createdBy: officerId,
      })
      .returning({ id: pickups.id });
    if (!pickup) {
      return { ok: false, error: { code: "PICKUP_CREATE_FAILED", message: "Pengangkutan gagal dicatat." } };
    }

    await tx.insert(auditLogs).values({
      userId: officerId,
      action: "pickup.create",
      entityType: "pickup",
      entityId: pickup.id,
      afterValue: {
        customerCode: customer.customerCode,
        status: status.name,
        occurredAt: occurredAt.toISOString(),
      },
      reason: input.note || null,
    });
    return { ok: true, data: { pickupId: pickup.id, changed: true } };
  });
}
