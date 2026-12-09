import { and, asc, desc, eq, lte } from "drizzle-orm";
import { sql } from "drizzle-orm";
import { db } from "../../server/db/client";
import {
  auditLogs,
  billStatuses,
  bills,
  customers,
  members,
  paymentStatuses,
  payments,
  serviceTariffs,
  serviceTypes,
} from "../../server/db/schema";
import type {
  createBillSchema,
  createServiceTariffSchema,
  createServiceTypeSchema,
  cancelBillSchema,
} from "./schema";
import { z } from "zod";

export type BillActionResult =
  | { ok: true; data: { changed: boolean; billId?: string } }
  | { ok: false; error: { code: string; message: string } };

function parseJakartaDateTime(value: string) {
  const date = new Date(`${value}:00+07:00`);
  if (Number.isNaN(date.getTime())) throw new Error("Waktu tidak valid.");
  return date;
}

function parseJakartaDate(value: string) {
  const date = new Date(`${value}T23:59:00+07:00`);
  if (Number.isNaN(date.getTime())) throw new Error("Tanggal tidak valid.");
  return date;
}

export async function getServiceTypes() {
  return db
    .select({ id: serviceTypes.id, name: serviceTypes.name })
    .from(serviceTypes)
    .where(eq(serviceTypes.active, true))
    .orderBy(asc(serviceTypes.name));
}

export async function getServiceTariffs() {
  const types = await getServiceTypes();
  const now = new Date();
  return Promise.all(types.map(async (type) => {
    const [tariff] = await db
      .select({ amount: serviceTariffs.amount, effectiveFrom: serviceTariffs.effectiveFrom })
      .from(serviceTariffs)
      .where(and(eq(serviceTariffs.serviceTypeId, type.id), lte(serviceTariffs.effectiveFrom, now)))
      .orderBy(desc(serviceTariffs.effectiveFrom))
      .limit(1);
    return { ...type, tariff };
  }));
}

export async function createServiceType(
  input: z.infer<typeof createServiceTypeSchema>,
  actorId: string,
) {
  return db.transaction(async (tx) => {
    const [existing] = await tx
      .select({ id: serviceTypes.id })
      .from(serviceTypes)
      .where(eq(serviceTypes.name, input.name))
      .limit(1);
    if (existing) {
      return { ok: false as const, error: { code: "SERVICE_EXISTS", message: "Jenis layanan tersebut sudah ada." } };
    }
    const [created] = await tx
      .insert(serviceTypes)
      .values({ name: input.name, active: true })
      .returning({ id: serviceTypes.id });
    await tx.insert(auditLogs).values({
      userId: actorId,
      action: "service.create",
      entityType: "service_type",
      entityId: created.id,
      afterValue: { name: input.name, active: true },
    });
    return { ok: true as const, data: { changed: true } };
  });
}

export async function createServiceTariff(
  input: z.infer<typeof createServiceTariffSchema>,
  actorId: string,
) {
  const effectiveFrom = parseJakartaDateTime(input.effectiveFrom);
  if (!Number.isSafeInteger(Number(input.amount))) {
    return { ok: false as const, error: { code: "AMOUNT_TOO_LARGE", message: "Tarif melebihi batas yang didukung." } };
  }
  const amount = Number(input.amount);
  return db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${input.serviceTypeId}))`);
    const [type] = await tx
      .select({ id: serviceTypes.id, name: serviceTypes.name, active: serviceTypes.active })
      .from(serviceTypes)
      .where(eq(serviceTypes.id, input.serviceTypeId))
      .limit(1);
    if (!type?.active) {
      return { ok: false as const, error: { code: "SERVICE_MISSING", message: "Jenis layanan tidak ditemukan atau tidak aktif." } };
    }
    const [existing] = await tx
      .select({ id: serviceTariffs.id })
      .from(serviceTariffs)
      .where(and(eq(serviceTariffs.serviceTypeId, type.id), eq(serviceTariffs.effectiveFrom, effectiveFrom)))
      .limit(1);
    if (existing) {
      return { ok: false as const, error: { code: "TARIFF_EXISTS", message: "Tarif pada waktu efektif tersebut sudah ada." } };
    }
    const [previous] = await tx
      .select({ amount: serviceTariffs.amount, effectiveFrom: serviceTariffs.effectiveFrom })
      .from(serviceTariffs)
      .where(and(eq(serviceTariffs.serviceTypeId, type.id), lte(serviceTariffs.effectiveFrom, effectiveFrom)))
      .orderBy(desc(serviceTariffs.effectiveFrom))
      .limit(1);
    const [created] = await tx
      .insert(serviceTariffs)
      .values({ serviceTypeId: type.id, amount, effectiveFrom, createdBy: actorId })
      .returning({ id: serviceTariffs.id });
    await tx.insert(auditLogs).values({
      userId: actorId,
      action: "service.tariff_create",
      entityType: "service_tariff",
      entityId: String(created.id),
      beforeValue: previous ? { amount: previous.amount, effectiveFrom: previous.effectiveFrom.toISOString() } : null,
      afterValue: { serviceTypeId: type.id, amount, effectiveFrom: effectiveFrom.toISOString() },
    });
    return { ok: true as const, data: { changed: true } };
  });
}

export async function createBill(
  input: z.infer<typeof createBillSchema>,
  actorId: string,
): Promise<BillActionResult> {
  return db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${input.idempotencyKey}))`);
    const [existing] = await tx
      .select({ id: bills.id })
      .from(bills)
      .where(eq(bills.idempotencyKey, input.idempotencyKey))
      .limit(1);
    if (existing) return { ok: true, data: { changed: false, billId: existing.id } };

    const [customer] = await tx
      .select({ id: customers.id, active: customers.active })
      .from(customers)
      .where(eq(customers.customerCode, input.customerCode))
      .limit(1);
    if (!customer) return { ok: false, error: { code: "CUSTOMER_NOT_FOUND", message: "Kode pelanggan tidak ditemukan." } };
    if (!customer.active) return { ok: false, error: { code: "CUSTOMER_INACTIVE", message: "Pelanggan tidak aktif." } };

    const [service] = await tx
      .select({ id: serviceTypes.id, name: serviceTypes.name, active: serviceTypes.active })
      .from(serviceTypes)
      .where(eq(serviceTypes.id, input.serviceTypeId))
      .limit(1);
    if (!service?.active) return { ok: false, error: { code: "SERVICE_MISSING", message: "Jenis layanan tidak ditemukan atau tidak aktif." } };

    const periodKey = `${customer.id}:${service.id}:${input.period}`;
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${periodKey}))`);
    const [duplicate] = await tx
      .select({ id: bills.id })
      .from(bills)
      .where(and(
        eq(bills.customerId, customer.id),
        eq(bills.serviceTypeId, service.id),
        eq(bills.period, input.period),
      ))
      .limit(1);
    if (duplicate) {
      return { ok: false, error: { code: "BILL_EXISTS", message: "Tagihan untuk pelanggan, layanan, dan periode tersebut sudah tersedia." } };
    }

    const billDate = parseJakartaDate(`${input.period}-01`);
    const [tariff] = await tx
      .select({ amount: serviceTariffs.amount })
      .from(serviceTariffs)
      .where(and(eq(serviceTariffs.serviceTypeId, service.id), lte(serviceTariffs.effectiveFrom, billDate)))
      .orderBy(desc(serviceTariffs.effectiveFrom))
      .limit(1);
    if (!tariff) return { ok: false, error: { code: "TARIFF_MISSING", message: `Tarif untuk ${service.name} belum diatur.` } };

    const [status] = await tx
      .select({ id: billStatuses.id, name: billStatuses.name })
      .from(billStatuses)
      .where(and(eq(billStatuses.code, "unpaid"), eq(billStatuses.active, true)))
      .limit(1);
    if (!status)     return { ok: false, error: { code: "STATUS_MISSING", message: "Status tagihan belum dibayar belum dikonfigurasi." } };

    const [created] = await tx
      .insert(bills)
      .values({
        idempotencyKey: input.idempotencyKey,
        customerId: customer.id,
        serviceTypeId: service.id,
        statusId: status.id,
        period: input.period,
        dueDate: parseJakartaDate(input.dueDate),
        amountSnapshot: tariff.amount,
        serviceNameSnapshot: service.name,
        statusNameSnapshot: status.name,
        createdBy: actorId,
      })
      .returning({ id: bills.id });
    await tx.insert(auditLogs).values({
      userId: actorId,
      action: "bill.create",
      entityType: "bill",
      entityId: created.id,
      afterValue: { customerId: customer.id, service: service.name, period: input.period, amountSnapshot: tariff.amount },
    });
    return { ok: true, data: { changed: true, billId: created.id } };
  });
}

export async function getBills() {
  return db
    .select({
      id: bills.id,
      customerCode: customers.customerCode,
      memberName: members.displayName,
      period: bills.period,
      dueDate: bills.dueDate,
      amount: bills.amountSnapshot,
      serviceName: bills.serviceNameSnapshot,
      statusName: bills.statusNameSnapshot,
      statusCode: billStatuses.code,
    })
    .from(bills)
    .innerJoin(customers, eq(customers.id, bills.customerId))
    .innerJoin(members, eq(members.id, customers.memberId))
    .innerJoin(billStatuses, eq(billStatuses.id, bills.statusId))
    .orderBy(desc(bills.createdAt));
}

export async function cancelBill(
  input: z.infer<typeof cancelBillSchema>,
  actorId: string,
): Promise<BillActionResult> {
  return db.transaction(async (tx) => {
    const [bill] = await tx
      .select({
        id: bills.id,
        statusName: bills.statusNameSnapshot,
        statusCode: billStatuses.code,
      })
      .from(bills)
      .innerJoin(billStatuses, eq(billStatuses.id, bills.statusId))
      .where(eq(bills.id, input.billId))
      .for("update")
      .limit(1);
    if (!bill) {
      return { ok: false, error: { code: "NOT_FOUND", message: "Tagihan tidak ditemukan." } };
    }
    if (bill.statusCode === "cancelled") {
      return { ok: true, data: { changed: false, billId: bill.id } };
    }
    if (bill.statusCode === "paid") {
      return { ok: false, error: { code: "BILL_PAID", message: "Tagihan yang sudah lunas tidak dapat dibatalkan." } };
    }
    const [pendingPayment] = await tx
      .select({ id: payments.id })
      .from(payments)
      .innerJoin(paymentStatuses, eq(paymentStatuses.id, payments.statusId))
      .where(and(eq(payments.billId, bill.id), eq(paymentStatuses.code, "pending")))
      .limit(1);
    if (pendingPayment) {
      return { ok: false, error: { code: "BILL_PAYMENT_PENDING", message: "Tolak atau batalkan pembayaran yang menunggu verifikasi sebelum membatalkan tagihan." } };
    }
    const [cancelled] = await tx
      .select({ id: billStatuses.id, name: billStatuses.name })
      .from(billStatuses)
      .where(and(eq(billStatuses.code, "cancelled"), eq(billStatuses.active, true)))
      .limit(1);
    if (!cancelled) {
      return { ok: false, error: { code: "STATUS_MISSING", message: "Status tagihan Dibatalkan belum dikonfigurasi." } };
    }
    await tx
      .update(bills)
      .set({
        statusId: cancelled.id,
        statusNameSnapshot: cancelled.name,
        reason: input.reason,
      })
      .where(eq(bills.id, bill.id));
    await tx.insert(auditLogs).values({
      userId: actorId,
      action: "bill.cancel",
      entityType: "bill",
      entityId: bill.id,
      beforeValue: { status: bill.statusName },
      afterValue: { status: cancelled.name },
      reason: input.reason,
    });
    return { ok: true, data: { changed: true, billId: bill.id } };
  });
}
