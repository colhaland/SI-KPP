"use server";

import { requirePermission } from "../../server/rbac/require-permission";
import { getCurrentSession } from "../../server/auth/session";
import {
  deactivateCustomerQr,
  getCustomerForMemberUser,
  reissueCustomerQr,
  recordCustomerQrScan,
} from "./service";

export type CustomerQrActionResult =
  | { ok: true; data: { token: string } }
  | { ok: false; error: { code: string; message: string } };

export type CustomerQrScanActionResult =
  | { ok: true; data: { customerId: string; customerCode: string } }
  | { ok: false; error: { code: string; message: string } };

export async function reissueMemberQrAction(): Promise<CustomerQrActionResult> {
  const session = await getCurrentSession();
  if (!session) {
    return { ok: false, error: { code: "UNAUTHENTICATED", message: "Sesi masuk tidak ditemukan." } };
  }
  const customer = await getCustomerForMemberUser(session.user.id);
  if (!customer) {
    return { ok: false, error: { code: "NOT_FOUND", message: "Data pelanggan tidak ditemukan." } };
  }
  const result = await reissueCustomerQr(customer.customerId, session.user.id);
  if (!result.ok) return result;
  return { ok: true, data: { token: result.data.token } };
}

export async function deactivateCustomerQrAction(
  formData: FormData,
) {
  const access = await requirePermission("member.update");
  if (!access.ok) return { ok: false, error: access.error };
  const customerId = String(formData.get("customerId") ?? "");
  const reason = String(formData.get("reason") ?? "").trim();
  return deactivateCustomerQr(customerId, reason, access.userId);
}

export async function recordCustomerQrScanAction(
  formData: FormData,
): Promise<CustomerQrScanActionResult> {
  const access = await requirePermission("collection.view");
  if (!access.ok) return { ok: false, error: access.error };
  const token = String(formData.get("token") ?? "").trim();
  if (!token) {
    return { ok: false, error: { code: "VALIDATION_ERROR", message: "Kode QR tidak boleh kosong." } };
  }
  return recordCustomerQrScan(token, access.userId);
}
