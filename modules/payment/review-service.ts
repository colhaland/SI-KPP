import { and, eq } from "drizzle-orm";
import { db } from "../../server/db/client";
import {
  auditLogs,
  billStatuses,
  bills,
  paymentStatuses,
  payments,
} from "../../server/db/schema";
import type { PaymentActionResult } from "./service";

export async function verifyPayment(paymentId: string, actorId: string): Promise<PaymentActionResult> {
  return db.transaction(async (tx) => {
    const [payment] = await tx
      .select({
        id: payments.id,
        billId: payments.billId,
        method: payments.method,
        statusCode: paymentStatuses.code,
        statusName: payments.statusNameSnapshot,
      })
      .from(payments)
      .innerJoin(paymentStatuses, eq(paymentStatuses.id, payments.statusId))
      .where(eq(payments.id, paymentId))
      .for("update")
      .limit(1);
    if (!payment) {
      return { ok: false, error: { code: "PAYMENT_NOT_FOUND", message: "Pembayaran tidak ditemukan." } };
    }
    if (payment.statusCode === "verified") {
      return { ok: true, data: { changed: false, paymentId, statusCode: payment.statusCode } };
    }
    if (payment.statusCode !== "pending" || payment.method !== "transfer") {
      return { ok: false, error: { code: "PAYMENT_NOT_PENDING", message: "Hanya pembayaran transfer yang menunggu verifikasi dapat disetujui." } };
    }

    const [bill] = await tx
      .select({ id: bills.id, statusCode: billStatuses.code })
      .from(bills)
      .innerJoin(billStatuses, eq(billStatuses.id, bills.statusId))
      .where(eq(bills.id, payment.billId))
      .for("update")
      .limit(1);
    if (!bill || bill.statusCode === "cancelled") {
      return { ok: false, error: { code: "BILL_UNAVAILABLE", message: "Tagihan telah dibatalkan atau tidak tersedia." } };
    }
    if (bill.statusCode === "paid") {
      return { ok: false, error: { code: "BILL_PAID", message: "Tagihan sudah lunas oleh pembayaran lain." } };
    }

    const [verifiedStatus] = await tx
      .select({ id: paymentStatuses.id, name: paymentStatuses.name })
      .from(paymentStatuses)
      .where(and(eq(paymentStatuses.code, "verified"), eq(paymentStatuses.active, true)))
      .limit(1);
    const [paidBillStatus] = await tx
      .select({ id: billStatuses.id, name: billStatuses.name })
      .from(billStatuses)
      .where(and(eq(billStatuses.code, "paid"), eq(billStatuses.active, true)))
      .limit(1);
    if (!verifiedStatus || !paidBillStatus) {
      return { ok: false, error: { code: "STATUS_MISSING", message: "Status pembayaran atau tagihan belum dikonfigurasi." } };
    }

    const verifiedAt = new Date();
    await tx
      .update(payments)
      .set({
        statusId: verifiedStatus.id,
        statusNameSnapshot: verifiedStatus.name,
        verifiedBy: actorId,
        verifiedAt,
      })
      .where(eq(payments.id, payment.id));
    await tx
      .update(bills)
      .set({ statusId: paidBillStatus.id, statusNameSnapshot: paidBillStatus.name })
      .where(eq(bills.id, bill.id));
    await tx.insert(auditLogs).values({
      userId: actorId,
      action: "payment.verify",
      entityType: "payment",
      entityId: payment.id,
      beforeValue: { status: payment.statusName },
      afterValue: { status: verifiedStatus.name, billStatus: paidBillStatus.name },
    });
    return { ok: true, data: { changed: true, paymentId, statusCode: "verified" } };
  });
}

export async function rejectPayment(
  paymentId: string,
  reason: string,
  actorId: string,
): Promise<PaymentActionResult> {
  return db.transaction(async (tx) => {
    const [payment] = await tx
      .select({
        id: payments.id,
        method: payments.method,
        statusCode: paymentStatuses.code,
        statusName: payments.statusNameSnapshot,
      })
      .from(payments)
      .innerJoin(paymentStatuses, eq(paymentStatuses.id, payments.statusId))
      .where(eq(payments.id, paymentId))
      .for("update")
      .limit(1);
    if (!payment) {
      return { ok: false, error: { code: "PAYMENT_NOT_FOUND", message: "Pembayaran tidak ditemukan." } };
    }
    if (payment.statusCode === "rejected") {
      return { ok: true, data: { changed: false, paymentId, statusCode: payment.statusCode } };
    }
    if (payment.statusCode !== "pending" || payment.method !== "transfer") {
      return { ok: false, error: { code: "PAYMENT_NOT_PENDING", message: "Hanya transfer yang menunggu verifikasi dapat ditolak." } };
    }

    const [rejectedStatus] = await tx
      .select({ id: paymentStatuses.id, name: paymentStatuses.name })
      .from(paymentStatuses)
      .where(and(eq(paymentStatuses.code, "rejected"), eq(paymentStatuses.active, true)))
      .limit(1);
    if (!rejectedStatus) {
      return { ok: false, error: { code: "STATUS_MISSING", message: "Status pembayaran Ditolak belum dikonfigurasi." } };
    }

    await tx
      .update(payments)
      .set({
        statusId: rejectedStatus.id,
        statusNameSnapshot: rejectedStatus.name,
        reason,
      })
      .where(eq(payments.id, payment.id));
    await tx.insert(auditLogs).values({
      userId: actorId,
      action: "payment.reject",
      entityType: "payment",
      entityId: payment.id,
      beforeValue: { status: payment.statusName },
      afterValue: { status: rejectedStatus.name },
      reason,
    });
    return { ok: true, data: { changed: true, paymentId, statusCode: "rejected" } };
  });
}

export async function cancelPayment(
  paymentId: string,
  reason: string,
  actorId: string,
): Promise<PaymentActionResult> {
  return db.transaction(async (tx) => {
    const [payment] = await tx
      .select({
        id: payments.id,
        billId: payments.billId,
        statusCode: paymentStatuses.code,
        statusName: payments.statusNameSnapshot,
        billStatusBeforePaymentId: payments.billStatusBeforePaymentId,
        billStatusBeforePaymentName: payments.billStatusBeforePaymentNameSnapshot,
      })
      .from(payments)
      .innerJoin(paymentStatuses, eq(paymentStatuses.id, payments.statusId))
      .where(eq(payments.id, paymentId))
      .for("update")
      .limit(1);
    if (!payment) {
      return { ok: false, error: { code: "PAYMENT_NOT_FOUND", message: "Pembayaran tidak ditemukan." } };
    }
    if (payment.statusCode === "cancelled") {
      return { ok: true, data: { changed: false, paymentId, statusCode: payment.statusCode } };
    }
    if (payment.statusCode === "rejected") {
      return { ok: false, error: { code: "PAYMENT_REJECTED", message: "Pembayaran yang ditolak tidak perlu dibatalkan." } };
    }

    const [bill] = await tx
      .select({ id: bills.id, statusCode: billStatuses.code })
      .from(bills)
      .innerJoin(billStatuses, eq(billStatuses.id, bills.statusId))
      .where(eq(bills.id, payment.billId))
      .for("update")
      .limit(1);
    if (!bill) {
      return { ok: false, error: { code: "BILL_UNAVAILABLE", message: "Tagihan pembayaran tidak ditemukan." } };
    }

    const [cancelledStatus] = await tx
      .select({ id: paymentStatuses.id, name: paymentStatuses.name })
      .from(paymentStatuses)
      .where(and(eq(paymentStatuses.code, "cancelled"), eq(paymentStatuses.active, true)))
      .limit(1);
    if (!cancelledStatus) {
      return { ok: false, error: { code: "STATUS_MISSING", message: "Status pembayaran Dibatalkan belum dikonfigurasi." } };
    }

    let restoredBillStatus: { id: string; name: string } | undefined;
    if (payment.statusCode === "verified") {
      if (bill.statusCode !== "paid") {
        return { ok: false, error: { code: "BILL_STATE_INVALID", message: "Status tagihan tidak sesuai dengan pembayaran terverifikasi." } };
      }
      restoredBillStatus = {
        id: payment.billStatusBeforePaymentId,
        name: payment.billStatusBeforePaymentName,
      };
    }

    await tx
      .update(payments)
      .set({
        statusId: cancelledStatus.id,
        statusNameSnapshot: cancelledStatus.name,
        reason,
        cancelledBy: actorId,
        cancelledAt: new Date(),
      })
      .where(eq(payments.id, payment.id));
    if (restoredBillStatus) {
      await tx
        .update(bills)
        .set({ statusId: restoredBillStatus.id, statusNameSnapshot: restoredBillStatus.name })
        .where(eq(bills.id, bill.id));
    }
    await tx.insert(auditLogs).values({
      userId: actorId,
      action: "payment.cancel",
      entityType: "payment",
      entityId: payment.id,
      beforeValue: { status: payment.statusName, billStatus: bill.statusCode },
      afterValue: {
        status: cancelledStatus.name,
        billStatus: restoredBillStatus?.name ?? bill.statusCode,
      },
      reason,
    });
    return { ok: true, data: { changed: true, paymentId, statusCode: "cancelled" } };
  });
}
