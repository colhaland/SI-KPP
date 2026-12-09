"use server";

import { revalidatePath } from "next/cache";
import { requirePermission } from "../../server/rbac/require-permission";
import {
  cancelBillSchema,
  createBillSchema,
  createServiceTariffSchema,
  createServiceTypeSchema,
} from "./schema";
import {
  cancelBill,
  createBill,
  createServiceTariff,
  createServiceType,
  type BillActionResult,
} from "./service";

export type BillManagementActionResult =
  | { ok: true; data: { changed: boolean; billId?: string } }
  | { ok: false; error: { code: string; message: string } };

export async function createServiceTypeAction(formData: FormData): Promise<BillManagementActionResult> {
  const access = await requirePermission("finance.create");
  if (!access.ok) return { ok: false, error: access.error };
  const parsed = createServiceTypeSchema.safeParse({ name: formData.get("name") });
  if (!parsed.success) return { ok: false, error: { code: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message ?? "Jenis layanan tidak valid." } };
  const result = await createServiceType(parsed.data, access.userId);
  if (result.ok) revalidatePath("/dashboard/bills");
  return result;
}

export async function createServiceTariffAction(formData: FormData): Promise<BillManagementActionResult> {
  const access = await requirePermission("finance.create");
  if (!access.ok) return { ok: false, error: access.error };
  const parsed = createServiceTariffSchema.safeParse({
    serviceTypeId: formData.get("serviceTypeId"),
    amount: formData.get("amount"),
    effectiveFrom: formData.get("effectiveFrom"),
  });
  if (!parsed.success) return { ok: false, error: { code: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message ?? "Tarif tidak valid." } };
  const result = await createServiceTariff(parsed.data, access.userId);
  if (result.ok) revalidatePath("/dashboard/bills");
  return result;
}

export async function createBillAction(formData: FormData): Promise<BillActionResult> {
  const access = await requirePermission("finance.create");
  if (!access.ok) return { ok: false, error: access.error };
  const parsed = createBillSchema.safeParse({
    idempotencyKey: formData.get("idempotencyKey"),
    customerCode: formData.get("customerCode"),
    serviceTypeId: formData.get("serviceTypeId"),
    period: formData.get("period"),
    dueDate: formData.get("dueDate"),
  });
  if (!parsed.success) return { ok: false, error: { code: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message ?? "Tagihan tidak valid." } };
  const result = await createBill(parsed.data, access.userId);
  if (result.ok) revalidatePath("/dashboard/bills");
  return result;
}

export async function cancelBillAction(formData: FormData): Promise<BillActionResult> {
  const access = await requirePermission("finance.create");
  if (!access.ok) return { ok: false, error: access.error };
  const parsed = cancelBillSchema.safeParse({
    billId: formData.get("billId"),
    reason: formData.get("reason"),
  });
  if (!parsed.success) return { ok: false, error: { code: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message ?? "Pembatalan tidak valid." } };
  const result = await cancelBill(parsed.data, access.userId);
  if (result.ok) revalidatePath("/dashboard/bills");
  return result;
}
