"use server";

import { revalidatePath } from "next/cache";
import { getCurrentSession } from "../../server/auth/session";
import { requirePermission } from "../../server/rbac/require-permission";
import { cancelPaymentSchema, recordPaymentSchema, rejectPaymentSchema, paymentDecisionSchema } from "./schema";
import { maximumPaymentProofSize, validatePaymentProof } from "./proof";
import {
  recordPayment,
  type PaymentActionResult,
  type PaymentProofUpload,
} from "./service";
import { cancelPayment, rejectPayment, verifyPayment } from "./review-service";

type ProofResult =
  | { ok: true; proof?: PaymentProofUpload }
  | { ok: false; error: { code: string; message: string } };

async function parseProofFile(formData: FormData, method: "cash" | "transfer"): Promise<ProofResult> {
  const file = formData.get("proof");
  if (!(file instanceof File) || file.size === 0) {
    return method === "transfer"
      ? { ok: false, error: { code: "PROOF_REQUIRED", message: "Unggah bukti transfer terlebih dahulu." } }
      : { ok: true };
  }
  if (method === "cash") {
    return { ok: false, error: { code: "PROOF_NOT_ALLOWED", message: "Bukti transfer hanya digunakan untuk pembayaran transfer." } };
  }
  if (file.size > maximumPaymentProofSize) {
    return { ok: false, error: { code: "PROOF_TOO_LARGE", message: "Ukuran bukti transfer maksimal 5 MB." } };
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  const validation = validatePaymentProof(file.size, file.type, bytes);
  if (!validation.ok && validation.code === "PROOF_TOO_LARGE") {
    return { ok: false, error: { code: validation.code, message: "Ukuran bukti transfer maksimal 5 MB." } };
  }
  if (!validation.ok) {
    return { ok: false, error: { code: "PROOF_TYPE_INVALID", message: "Bukti harus berupa gambar JPEG, PNG, atau dokumen PDF yang valid." } };
  }
  return { ok: true, proof: { bytes, mimeType: file.type, extension: validation.extension } };
}

function refreshPaymentViews() {
  revalidatePath("/dashboard/bills");
  revalidatePath("/portal");
}

export async function recordPaymentAction(formData: FormData): Promise<PaymentActionResult> {
  const access = await requirePermission("finance.create");
  if (!access.ok) return { ok: false, error: access.error };

  const parsed = recordPaymentSchema.safeParse({
    idempotencyKey: formData.get("idempotencyKey"),
    billId: formData.get("billId"),
    method: formData.get("method"),
    reference: formData.get("reference") || undefined,
  });
  if (!parsed.success) {
    return { ok: false, error: { code: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message ?? "Pembayaran tidak valid." } };
  }
  const proofResult = await parseProofFile(formData, parsed.data.method);
  if (!proofResult.ok) return proofResult;

  const result = await recordPayment(parsed.data, access.userId, { type: "staff" }, proofResult.proof);
  if (result.ok) refreshPaymentViews();
  return result;
}

export async function submitResidentTransferAction(formData: FormData): Promise<PaymentActionResult> {
  const session = await getCurrentSession();
  if (!session) {
    return { ok: false, error: { code: "UNAUTHENTICATED", message: "Silakan masuk kembali untuk mengirim bukti transfer." } };
  }
  const parsed = recordPaymentSchema.safeParse({
    idempotencyKey: formData.get("idempotencyKey"),
    billId: formData.get("billId"),
    method: "transfer",
    reference: formData.get("reference"),
  });
  if (!parsed.success) {
    return { ok: false, error: { code: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message ?? "Pembayaran tidak valid." } };
  }
  const proofResult = await parseProofFile(formData, "transfer");
  if (!proofResult.ok || !proofResult.proof) {
    return proofResult.ok
      ? { ok: false, error: { code: "PROOF_REQUIRED", message: "Unggah bukti transfer terlebih dahulu." } }
      : proofResult;
  }

  const result = await recordPayment(parsed.data, session.user.id, { type: "resident" }, proofResult.proof);
  if (result.ok) refreshPaymentViews();
  return result;
}

export async function verifyPaymentAction(formData: FormData): Promise<PaymentActionResult> {
  const access = await requirePermission("finance.verify");
  if (!access.ok) return { ok: false, error: access.error };
  const parsed = paymentDecisionSchema.safeParse({ paymentId: formData.get("paymentId") });
  if (!parsed.success) {
    return { ok: false, error: { code: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message ?? "Pembayaran tidak valid." } };
  }
  const result = await verifyPayment(parsed.data.paymentId, access.userId);
  if (result.ok) refreshPaymentViews();
  return result;
}

export async function rejectPaymentAction(formData: FormData): Promise<PaymentActionResult> {
  const access = await requirePermission("finance.verify");
  if (!access.ok) return { ok: false, error: access.error };
  const parsed = rejectPaymentSchema.safeParse({
    paymentId: formData.get("paymentId"),
    reason: formData.get("reason"),
  });
  if (!parsed.success) {
    return { ok: false, error: { code: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message ?? "Penolakan pembayaran tidak valid." } };
  }
  const result = await rejectPayment(parsed.data.paymentId, parsed.data.reason, access.userId);
  if (result.ok) refreshPaymentViews();
  return result;
}

export async function cancelPaymentAction(formData: FormData): Promise<PaymentActionResult> {
  const access = await requirePermission("finance.verify");
  if (!access.ok) return { ok: false, error: access.error };
  const parsed = cancelPaymentSchema.safeParse({
    paymentId: formData.get("paymentId"),
    reason: formData.get("reason"),
  });
  if (!parsed.success) {
    return { ok: false, error: { code: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message ?? "Pembatalan pembayaran tidak valid." } };
  }
  const result = await cancelPayment(parsed.data.paymentId, parsed.data.reason, access.userId);
  if (result.ok) refreshPaymentViews();
  return result;
}
