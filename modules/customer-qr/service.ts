import { randomBytes } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { db } from "../../server/db/client";
import {
  auditLogs,
  customerQrScans,
  customerQrTokens,
  customers,
  households,
  members,
  users,
} from "../../server/db/schema";
import { hashQrToken } from "../../lib/customer-qr";

export type CustomerQrResult =
  | { ok: true; data: { customerId: string; customerCode: string; token: string } }
  | { ok: false; error: { code: string; message: string } };

export async function getOrCreateCustomerQr(
  customerId: string,
  actorId: string,
): Promise<CustomerQrResult> {
  return db.transaction(async (tx) => {
    const [customer] = await tx
      .select({
        id: customers.id,
        customerCode: customers.customerCode,
        active: customers.active,
      })
      .from(customers)
      .where(eq(customers.id, customerId))
      .limit(1);
    if (!customer) {
      return { ok: false, error: { code: "NOT_FOUND", message: "Pelanggan tidak ditemukan." } };
    }
    if (!customer.active) {
      return { ok: false, error: { code: "CUSTOMER_INACTIVE", message: "Pelanggan tidak aktif." } };
    }

    const [existing] = await tx
      .select({ tokenHash: customerQrTokens.tokenHash })
      .from(customerQrTokens)
      .where(and(eq(customerQrTokens.customerId, customer.id), eq(customerQrTokens.active, true)))
      .limit(1);
    if (existing) {
      return {
        ok: false,
        error: {
          code: "TOKEN_HIDDEN",
          message: "Token QR aktif tidak dapat ditampilkan ulang dalam bentuk mentah.",
        },
      };
    }

    const token = `SIKPP-${randomBytes(32).toString("base64url")}`;
    await tx.insert(customerQrTokens).values({
      customerId: customer.id,
      tokenHash: hashQrToken(token),
      active: true,
    });
    await tx.insert(auditLogs).values({
      userId: actorId,
      action: "customer.qr_issued",
      entityType: "customer",
      entityId: customer.id,
      afterValue: { active: true },
    });

    return {
      ok: true,
      data: { customerId: customer.id, customerCode: customer.customerCode, token },
    };
  });
}

export async function reissueCustomerQr(
  customerId: string,
  actorId: string,
): Promise<CustomerQrResult> {
  return db.transaction(async (tx) => {
    const [customer] = await tx
      .select({ id: customers.id, customerCode: customers.customerCode, active: customers.active })
      .from(customers)
      .where(eq(customers.id, customerId))
      .limit(1);
    if (!customer) {
      return { ok: false, error: { code: "NOT_FOUND", message: "Pelanggan tidak ditemukan." } };
    }
    if (!customer.active) {
      return { ok: false, error: { code: "CUSTOMER_INACTIVE", message: "Pelanggan tidak aktif." } };
    }

    await tx
      .update(customerQrTokens)
      .set({ active: false, revokedAt: new Date() })
      .where(and(eq(customerQrTokens.customerId, customer.id), eq(customerQrTokens.active, true)));

    const token = `SIKPP-${randomBytes(32).toString("base64url")}`;
    await tx.insert(customerQrTokens).values({
      customerId: customer.id,
      tokenHash: hashQrToken(token),
      active: true,
    });
    await tx.insert(auditLogs).values({
      userId: actorId,
      action: "customer.qr_reissued",
      entityType: "customer",
      entityId: customer.id,
      afterValue: { active: true },
    });
    return {
      ok: true,
      data: { customerId: customer.id, customerCode: customer.customerCode, token },
    };
  });
}

export async function deactivateCustomerQr(
  customerId: string,
  reason: string,
  actorId: string,
) {
  return db.transaction(async (tx) => {
    const [customer] = await tx
      .select({ id: customers.id })
      .from(customers)
      .where(eq(customers.id, customerId))
      .limit(1);
    if (!customer) {
      return { ok: false, error: { code: "NOT_FOUND", message: "Pelanggan tidak ditemukan." } };
    }
    if (!reason) {
      return { ok: false, error: { code: "REASON_REQUIRED", message: "Alasan penonaktifan wajib diisi." } };
    }

    const revokedTokens = await tx
      .update(customerQrTokens)
      .set({ active: false, revokedAt: new Date() })
      .where(and(eq(customerQrTokens.customerId, customer.id), eq(customerQrTokens.active, true)))
      .returning({ id: customerQrTokens.id });
    if (revokedTokens.length === 0) {
      return { ok: true, data: { changed: false } };
    }
    await tx.insert(auditLogs).values({
      userId: actorId,
      action: "customer.qr_deactivated",
      entityType: "customer",
      entityId: customer.id,
      afterValue: { active: false },
      reason,
    });
    return { ok: true, data: { changed: true } };
  });
}

export async function resolveCustomerQrToken(token: string) {
  const tokenHash = hashQrToken(token);
  const [row] = await db
    .select({
      customerId: customers.id,
      customerCode: customers.customerCode,
      customerActive: customers.active,
      memberId: members.id,
      memberName: members.displayName,
      address: households.address,
    })
    .from(customerQrTokens)
    .innerJoin(customers, eq(customers.id, customerQrTokens.customerId))
    .innerJoin(members, eq(members.id, customers.memberId))
    .innerJoin(households, eq(households.id, customers.householdId))
    .where(and(eq(customerQrTokens.tokenHash, tokenHash), eq(customerQrTokens.active, true)))
    .limit(1);
  if (!row) return null;
  if (!row.customerActive) return null;
  return row;
}

export async function recordCustomerQrScan(
  token: string,
  officerId: string,
) {
  return db.transaction(async (tx) => {
    const tokenHash = hashQrToken(token);
    const [tokenRow] = await tx
      .select({
        customerId: customers.id,
        customerCode: customers.customerCode,
        customerActive: customers.active,
      })
      .from(customerQrTokens)
      .innerJoin(customers, eq(customers.id, customerQrTokens.customerId))
      .where(and(eq(customerQrTokens.tokenHash, tokenHash), eq(customerQrTokens.active, true)))
      .limit(1);

    const [officer] = await tx
      .select({ id: users.id, active: users.active })
      .from(users)
      .where(eq(users.id, officerId))
      .limit(1);
    if (!officer?.active) {
      return { ok: false as const, error: { code: "OFFICER_INACTIVE", message: "Petugas tidak aktif." } };
    }

    if (!tokenRow || !tokenRow.customerActive) {
      await tx.insert(customerQrScans).values({
        customerId: tokenRow?.customerId,
        officerId,
        result: "invalid",
      });
      return { ok: false as const, error: { code: "QR_INVALID", message: "QR pelanggan tidak valid atau telah dinonaktifkan." } };
    }

    await tx.insert(customerQrScans).values({
      customerId: tokenRow.customerId,
      officerId,
      result: "valid",
    });
    await tx.insert(auditLogs).values({
      userId: officerId,
      action: "customer.qr_scanned",
      entityType: "customer",
      entityId: tokenRow.customerId,
      afterValue: { result: "valid", customerCode: tokenRow.customerCode },
    });
    return {
      ok: true as const,
      data: { customerId: tokenRow.customerId, customerCode: tokenRow.customerCode },
    };
  });
}

export async function getCustomerForMemberUser(memberUserId: string) {
  const [row] = await db
    .select({
      customerId: customers.id,
      customerCode: customers.customerCode,
      memberId: members.id,
    })
    .from(members)
    .innerJoin(customers, eq(customers.memberId, members.id))
    .where(eq(members.userId, memberUserId))
    .limit(1);
  return row ?? null;
}

export async function getCustomerQrStatus(customerId: string) {
  const [token] = await db
    .select({ active: customerQrTokens.active, issuedAt: customerQrTokens.issuedAt })
    .from(customerQrTokens)
    .where(and(eq(customerQrTokens.customerId, customerId), eq(customerQrTokens.active, true)))
    .orderBy(customerQrTokens.issuedAt)
    .limit(1);
  return token ?? null;
}
