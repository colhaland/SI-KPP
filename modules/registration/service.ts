import * as argon2 from "argon2";
import { randomUUID } from "node:crypto";
import { and, asc, eq, or } from "drizzle-orm";
import { db } from "../../server/db/client";
import {
  auditLogs,
  customers,
  households,
  members,
  registrations,
  roles,
  userRoles,
  users,
} from "../../server/db/schema";
import type { CreateRegistrationInput } from "./schema";

export type RegistrationResult =
  | { ok: true; data: { registrationId: string; status: "pending" | "approved" | "rejected" } }
  | { ok: false; error: { code: string; message: string } };

export async function createRegistration(input: CreateRegistrationInput): Promise<RegistrationResult> {
  const existing = await db
    .select({ id: registrations.id, status: registrations.status })
    .from(registrations)
    .where(or(
      eq(registrations.idempotencyKey, input.idempotencyKey),
      and(eq(registrations.phoneNumber, input.phoneNumber), eq(registrations.status, "pending")),
    ))
    .limit(1);
  if (existing[0]) {
    return {
      ok: true,
      data: {
        registrationId: existing[0].id,
        status: existing[0].status as "pending" | "approved" | "rejected",
      },
    };
  }

  const pinHash = await argon2.hash(input.pin, { type: argon2.argon2id });
  const [registration] = await db
    .insert(registrations)
    .values({
      idempotencyKey: input.idempotencyKey,
      displayName: input.displayName,
      phoneNumber: input.phoneNumber,
      address: input.address,
      pinHash,
      status: "pending",
    })
    .onConflictDoNothing()
    .returning({ id: registrations.id, status: registrations.status });

  if (!registration) {
    const [reused] = await db
      .select({ id: registrations.id, status: registrations.status })
      .from(registrations)
      .where(eq(registrations.idempotencyKey, input.idempotencyKey))
      .limit(1);
    if (reused) {
      return {
        ok: true,
        data: {
          registrationId: reused.id,
          status: reused.status as "pending" | "approved" | "rejected",
        },
      };
    }
    return {
      ok: false,
      error: { code: "PHONE_PENDING", message: "Nomor telepon ini masih memiliki permohonan menunggu persetujuan." },
    };
  }

  return { ok: true, data: { registrationId: registration.id, status: "pending" } };
}

export async function getRegistrationStatus(phoneNumber: string) {
  return db
    .select({
      id: registrations.id,
      displayName: registrations.displayName,
      status: registrations.status,
      reason: registrations.reason,
      createdAt: registrations.createdAt,
      reviewedAt: registrations.reviewedAt,
    })
    .from(registrations)
    .where(eq(registrations.phoneNumber, phoneNumber))
    .orderBy(asc(registrations.createdAt));
}

export async function getPendingRegistrations() {
  return db
    .select({
      id: registrations.id,
      displayName: registrations.displayName,
      phoneNumber: registrations.phoneNumber,
      address: registrations.address,
      createdAt: registrations.createdAt,
    })
    .from(registrations)
    .where(eq(registrations.status, "pending"))
    .orderBy(asc(registrations.createdAt));
}

export type ReviewRegistrationResult =
  | { ok: true; data: { changed: boolean } }
  | { ok: false; error: { code: string; message: string } };

export async function approveRegistration(
  registrationId: string,
  actorId: string,
): Promise<ReviewRegistrationResult> {
  return db.transaction(async (tx) => {
    const [registration] = await tx
      .select()
      .from(registrations)
      .where(eq(registrations.id, registrationId))
      .for("update")
      .limit(1);
    if (!registration) {
      return { ok: false, error: { code: "NOT_FOUND", message: "Permohonan tidak ditemukan." } };
    }
    if (registration.status !== "pending") {
      return { ok: true, data: { changed: false } };
    }

    const [existingUser] = await tx
      .select({ id: users.id })
      .from(users)
      .where(or(eq(users.phoneNumber, registration.phoneNumber), eq(users.accountId, registration.phoneNumber)))
      .limit(1);
    if (existingUser) {
      return {
        ok: false,
        error: { code: "IDENTITY_EXISTS", message: "Nomor telepon sudah digunakan oleh akun lain." },
      };
    }
    const [existingMember] = await tx
      .select({ id: members.id })
      .from(members)
      .where(eq(members.phoneNumber, registration.phoneNumber))
      .limit(1);
    if (existingMember) {
      return {
        ok: false,
        error: { code: "IDENTITY_EXISTS", message: "Nomor telepon sudah terdaftar sebagai warga." },
      };
    }

    const [member] = await tx
      .insert(members)
      .values({
        displayName: registration.displayName,
        phoneNumber: registration.phoneNumber,
        address: registration.address,
      })
      .returning({ id: members.id });
    if (!member) {
      return { ok: false, error: { code: "MEMBER_CREATE_FAILED", message: "Data warga gagal dibuat." } };
    }

    const [household] = await tx
      .insert(households)
      .values({ memberId: member.id, address: registration.address })
      .returning({ id: households.id });
    if (!household) {
      return { ok: false, error: { code: "HOUSEHOLD_CREATE_FAILED", message: "Data rumah gagal dibuat." } };
    }

    const [user] = await tx
      .insert(users)
      .values({
        accountId: registration.phoneNumber,
        displayName: registration.displayName,
        phoneNumber: registration.phoneNumber,
        pinHash: registration.pinHash,
        active: true,
      })
      .returning({ id: users.id });
    if (!user) {
      return { ok: false, error: { code: "USER_CREATE_FAILED", message: "Akun warga gagal dibuat." } };
    }

    await tx.update(members).set({ userId: user.id }).where(eq(members.id, member.id));
    const customerCode = `P-${randomUUID().replaceAll("-", "").slice(0, 12).toUpperCase()}`;
    await tx.insert(customers).values({
      customerCode,
      memberId: member.id,
      householdId: household.id,
      active: true,
    });

    const [residentRole] = await tx
      .select({ id: roles.id })
      .from(roles)
      .where(eq(roles.name, "Warga/Pelanggan"))
      .limit(1);
    if (!residentRole) {
      return {
        ok: false,
        error: { code: "ROLE_MISSING", message: "Role Warga/Pelanggan belum dikonfigurasi." },
      };
    }
    await tx.insert(userRoles).values({ userId: user.id, roleId: residentRole.id });

    await tx
      .update(registrations)
      .set({
        status: "approved",
        reviewedBy: actorId,
        reviewedAt: new Date(),
      })
      .where(eq(registrations.id, registration.id));

    await tx.insert(auditLogs).values({
      userId: actorId,
      action: "member.approve",
      entityType: "registration",
      entityId: registration.id,
      beforeValue: { status: "pending" },
      afterValue: { status: "approved", memberId: member.id, customerCode },
    });

    return { ok: true, data: { changed: true } };
  });
}

export async function rejectRegistration(
  registrationId: string,
  reason: string,
  actorId: string,
): Promise<ReviewRegistrationResult> {
  return db.transaction(async (tx) => {
    const [registration] = await tx
      .select({ id: registrations.id, status: registrations.status })
      .from(registrations)
      .where(eq(registrations.id, registrationId))
      .for("update")
      .limit(1);
    if (!registration) {
      return { ok: false, error: { code: "NOT_FOUND", message: "Permohonan tidak ditemukan." } };
    }
    if (registration.status !== "pending") {
      return { ok: true, data: { changed: false } };
    }
    if (!reason) {
      return {
        ok: false,
        error: { code: "REASON_REQUIRED", message: "Alasan penolakan wajib diisi." },
      };
    }

    await tx
      .update(registrations)
      .set({
        status: "rejected",
        reason,
        reviewedBy: actorId,
        reviewedAt: new Date(),
      })
      .where(eq(registrations.id, registration.id));
    await tx.insert(auditLogs).values({
      userId: actorId,
      action: "member.reject",
      entityType: "registration",
      entityId: registration.id,
      beforeValue: { status: "pending" },
      afterValue: { status: "rejected" },
      reason,
    });
    return { ok: true, data: { changed: true } };
  });
}
