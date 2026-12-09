import { randomUUID } from "node:crypto";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { and, eq, inArray } from "drizzle-orm";
import { sql } from "drizzle-orm";
import { db } from "../../server/db/client";
import { getPaymentProofFilePath } from "../../server/storage/file-path";
import {
  auditLogs,
  billStatuses,
  bills,
  customers,
  members,
  paymentStatuses,
  payments,
} from "../../server/db/schema";
import type { recordPaymentSchema } from "./schema";
import type { z } from "zod";

type PaymentInput = z.infer<typeof recordPaymentSchema>;

export type PaymentProofUpload = {
  bytes: Buffer;
  mimeType: string;
  extension: "jpg" | "png" | "pdf";
};

export type PaymentActionResult =
  | { ok: true; data: { changed: boolean; paymentId?: string; statusCode?: string } }
  | { ok: false; error: { code: string; message: string } };

type PaymentActor = { type: "staff" } | { type: "resident" };

async function ownsBill(tx: Parameters<Parameters<typeof db.transaction>[0]>[0], billId: string, userId: string) {
  const [owner] = await tx
    .select({ id: members.id })
    .from(bills)
    .innerJoin(customers, eq(customers.id, bills.customerId))
    .innerJoin(members, eq(members.id, customers.memberId))
    .where(and(eq(bills.id, billId), eq(members.userId, userId)))
    .limit(1);
  return Boolean(owner);
}

export async function recordPayment(
  input: PaymentInput,
  actorId: string,
  actor: PaymentActor,
  proof?: PaymentProofUpload,
): Promise<PaymentActionResult> {
  let savedProofPath: string | null = null;
  try {
    return await db.transaction(async (tx) => {
      await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${input.idempotencyKey}))`);
      const [existing] = await tx
        .select({
          id: payments.id,
          billId: payments.billId,
          method: payments.method,
          reference: payments.reference,
          statusCode: paymentStatuses.code,
        })
        .from(payments)
        .innerJoin(paymentStatuses, eq(paymentStatuses.id, payments.statusId))
        .where(eq(payments.idempotencyKey, input.idempotencyKey))
        .limit(1);
      if (existing) {
        if (actor.type === "resident" && !(await ownsBill(tx, existing.billId, actorId))) {
          return { ok: false, error: { code: "FORBIDDEN", message: "Tagihan ini bukan milik akun Anda." } };
        }
        if (
          existing.billId !== input.billId ||
          existing.method !== input.method ||
          existing.reference !== (input.reference ?? null)
        ) {
          return { ok: false, error: { code: "IDEMPOTENCY_CONFLICT", message: "Kunci pengiriman telah digunakan untuk pembayaran lain." } };
        }
        return { ok: true, data: { changed: false, paymentId: existing.id, statusCode: existing.statusCode } };
      }

      if (actor.type === "resident" && input.method !== "transfer") {
        return { ok: false, error: { code: "METHOD_NOT_ALLOWED", message: "Warga hanya dapat mengirim laporan pembayaran transfer." } };
      }
      if ((input.method === "transfer" && (!proof || !input.reference)) || (input.method === "cash" && proof)) {
        return { ok: false, error: { code: "PROOF_INVALID", message: "Bukti dan referensi wajib untuk transfer, dan tidak digunakan untuk pembayaran tunai." } };
      }

      const [bill] = await tx
        .select({
          id: bills.id,
          amount: bills.amountSnapshot,
          statusCode: billStatuses.code,
          statusId: bills.statusId,
          statusName: bills.statusNameSnapshot,
        })
        .from(bills)
        .innerJoin(billStatuses, eq(billStatuses.id, bills.statusId))
        .where(eq(bills.id, input.billId))
        .for("update")
        .limit(1);
      if (!bill) {
        return { ok: false, error: { code: "BILL_NOT_FOUND", message: "Tagihan tidak ditemukan." } };
      }
      if (actor.type === "resident" && !(await ownsBill(tx, bill.id, actorId))) {
        return { ok: false, error: { code: "FORBIDDEN", message: "Tagihan ini bukan milik akun Anda." } };
      }
      if (bill.statusCode === "cancelled") {
        return { ok: false, error: { code: "BILL_CANCELLED", message: "Tagihan yang dibatalkan tidak dapat dibayar." } };
      }
      if (bill.statusCode === "paid") {
        return { ok: false, error: { code: "BILL_PAID", message: "Tagihan ini sudah lunas." } };
      }
      if (!Number.isSafeInteger(bill.amount) || bill.amount <= 0) {
        return { ok: false, error: { code: "AMOUNT_INVALID", message: "Nominal tagihan tidak dapat diproses dengan aman." } };
      }

      const [activePayment] = await tx
        .select({ id: payments.id })
        .from(payments)
        .innerJoin(paymentStatuses, eq(paymentStatuses.id, payments.statusId))
        .where(and(eq(payments.billId, bill.id), inArray(paymentStatuses.code, ["pending", "verified"])))
        .limit(1);
      if (activePayment) {
        return { ok: false, error: { code: "PAYMENT_EXISTS", message: "Tagihan sudah memiliki pembayaran yang menunggu verifikasi atau telah terverifikasi." } };
      }

      const nextStatusCode = input.method === "cash" ? "verified" : "pending";
      const [nextStatus] = await tx
        .select({ id: paymentStatuses.id, name: paymentStatuses.name })
        .from(paymentStatuses)
        .where(and(eq(paymentStatuses.code, nextStatusCode), eq(paymentStatuses.active, true)))
        .limit(1);
      if (!nextStatus) {
        return { ok: false, error: { code: "PAYMENT_STATUS_MISSING", message: `Status pembayaran ${nextStatusCode} belum dikonfigurasi.` } };
      }
      let paidStatus: { id: string; name: string } | undefined;
      if (input.method === "cash") {
        [paidStatus] = await tx
          .select({ id: billStatuses.id, name: billStatuses.name })
          .from(billStatuses)
          .where(and(eq(billStatuses.code, "paid"), eq(billStatuses.active, true)))
          .limit(1);
        if (!paidStatus) {
          return { ok: false, error: { code: "BILL_STATUS_MISSING", message: "Status tagihan Lunas belum dikonfigurasi." } };
        }
      }

      let proofFileKey: string | null = null;
      if (proof) {
        proofFileKey = `${randomUUID()}.${proof.extension}`;
        savedProofPath = getPaymentProofFilePath(proofFileKey);
        await mkdir(dirname(savedProofPath), { recursive: true, mode: 0o700 });
        await writeFile(savedProofPath, proof.bytes, { flag: "wx", mode: 0o600 });
      }

      const [created] = await tx
        .insert(payments)
        .values({
          idempotencyKey: input.idempotencyKey,
          billId: bill.id,
          method: input.method,
          statusId: nextStatus.id,
          billStatusBeforePaymentId: bill.statusId,
          billStatusBeforePaymentNameSnapshot: bill.statusName,
          statusNameSnapshot: nextStatus.name,
          amount: bill.amount,
          reference: input.reference ?? null,
          proofFileKey,
          proofMimeType: proof?.mimeType ?? null,
          verifiedBy: input.method === "cash" ? actorId : null,
          verifiedAt: input.method === "cash" ? new Date() : null,
          createdBy: actorId,
        })
        .returning({ id: payments.id });

      if (paidStatus) {
        await tx
          .update(bills)
          .set({ statusId: paidStatus.id, statusNameSnapshot: paidStatus.name })
          .where(eq(bills.id, bill.id));
      }

      await tx.insert(auditLogs).values({
        userId: actorId,
        action: input.method === "cash" ? "payment.cash_record" : "payment.transfer_submit",
        entityType: "payment",
        entityId: created.id,
        afterValue: {
          billId: bill.id,
          method: input.method,
          status: nextStatus.name,
          amount: bill.amount,
          reference: input.reference ?? null,
          proofAttached: Boolean(proofFileKey),
        },
      });

      return { ok: true, data: { changed: true, paymentId: created.id, statusCode: nextStatusCode } };
    });
  } catch (error) {
    if (savedProofPath) {
      try {
        await rm(savedProofPath, { force: true });
      } catch (cleanupError) {
        console.error("Could not remove uncommitted payment proof:", cleanupError);
      }
    }
    throw error;
  }
}

