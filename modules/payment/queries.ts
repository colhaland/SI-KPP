import { and, asc, desc, eq, inArray, isNotNull } from "drizzle-orm";
import { db } from "../../server/db/client";
import {
  billStatuses,
  bills,
  customers,
  members,
  paymentStatuses,
  payments,
} from "../../server/db/schema";

export async function getPayments() {
  return db
    .select({
      id: payments.id,
      billId: bills.id,
      memberName: members.displayName,
      customerCode: customers.customerCode,
      serviceName: bills.serviceNameSnapshot,
      period: bills.period,
      method: payments.method,
      amount: payments.amount,
      statusCode: paymentStatuses.code,
      statusName: payments.statusNameSnapshot,
      reference: payments.reference,
      proofFileKey: payments.proofFileKey,
      reason: payments.reason,
      createdAt: payments.createdAt,
    })
    .from(payments)
    .innerJoin(paymentStatuses, eq(paymentStatuses.id, payments.statusId))
    .innerJoin(bills, eq(bills.id, payments.billId))
    .innerJoin(customers, eq(customers.id, bills.customerId))
    .innerJoin(members, eq(members.id, customers.memberId))
    .orderBy(desc(payments.createdAt));
}

export async function getBillsWithActivePayments() {
  const rows = await db
    .select({ billId: payments.billId })
    .from(payments)
    .innerJoin(paymentStatuses, eq(paymentStatuses.id, payments.statusId))
    .where(inArray(paymentStatuses.code, ["pending", "verified"]));
  return new Set(rows.map((row) => row.billId));
}

export async function getMemberPayments(userId: string) {
  return db
    .select({
      id: payments.id,
      billId: bills.id,
      serviceName: bills.serviceNameSnapshot,
      period: bills.period,
      method: payments.method,
      amount: payments.amount,
      statusCode: paymentStatuses.code,
      statusName: payments.statusNameSnapshot,
      reference: payments.reference,
      proofFileKey: payments.proofFileKey,
      reason: payments.reason,
      createdAt: payments.createdAt,
    })
    .from(payments)
    .innerJoin(paymentStatuses, eq(paymentStatuses.id, payments.statusId))
    .innerJoin(bills, eq(bills.id, payments.billId))
    .innerJoin(customers, eq(customers.id, bills.customerId))
    .innerJoin(members, eq(members.id, customers.memberId))
    .where(eq(members.userId, userId))
    .orderBy(desc(payments.createdAt));
}

export async function getPaymentProofRecord(paymentId: string, ownerUserId?: string) {
  const conditions = [
    eq(payments.id, paymentId),
    isNotNull(payments.proofFileKey),
    isNotNull(payments.proofMimeType),
  ];
  if (ownerUserId) conditions.push(eq(members.userId, ownerUserId));

  const [proof] = await db
    .select({ fileKey: payments.proofFileKey, mimeType: payments.proofMimeType })
    .from(payments)
    .innerJoin(bills, eq(bills.id, payments.billId))
    .innerJoin(customers, eq(customers.id, bills.customerId))
    .innerJoin(members, eq(members.id, customers.memberId))
    .where(and(...conditions))
    .limit(1);
  return proof ?? null;
}

export async function getMemberBillsWithPayments(userId: string) {
  const memberBills = await db
    .select({
      id: bills.id,
      period: bills.period,
      dueDate: bills.dueDate,
      amount: bills.amountSnapshot,
      serviceName: bills.serviceNameSnapshot,
      statusName: bills.statusNameSnapshot,
      statusCode: billStatuses.code,
    })
    .from(bills)
    .innerJoin(billStatuses, eq(billStatuses.id, bills.statusId))
    .innerJoin(customers, eq(customers.id, bills.customerId))
    .innerJoin(members, eq(members.id, customers.memberId))
    .where(eq(members.userId, userId))
    .orderBy(asc(bills.dueDate));
  const memberPayments = await getMemberPayments(userId);
  return { bills: memberBills, payments: memberPayments };
}
