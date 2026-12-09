"use server";

import { revalidatePath } from "next/cache";
import { requirePermission } from "../../server/rbac/require-permission";
import {
  createRegistrationSchema,
  registrationReviewSchema,
} from "./schema";
import {
  approveRegistration,
  createRegistration,
  rejectRegistration,
  type RegistrationResult,
  type ReviewRegistrationResult,
} from "./service";

export type { ReviewRegistrationResult } from "./service";

export type CreateRegistrationActionResult =
  | { ok: true; data: { registrationId: string } }
  | { ok: false; error: { code: string; message: string } };

export async function createRegistrationAction(
  _previousState: CreateRegistrationActionResult,
  formData: FormData,
): Promise<CreateRegistrationActionResult> {
  const parsed = createRegistrationSchema.safeParse({
    idempotencyKey: formData.get("idempotencyKey"),
    displayName: formData.get("displayName"),
    phoneNumber: formData.get("phoneNumber"),
    address: formData.get("address"),
    pin: formData.get("pin"),
    confirmation: formData.get("confirmation"),
  });
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message: parsed.error.issues[0]?.message ?? "Data pendaftaran tidak valid.",
      },
    };
  }

  const result: RegistrationResult = await createRegistration(parsed.data);
  if (!result.ok) return result;
  return { ok: true, data: { registrationId: result.data.registrationId } };
}

export async function approveRegistrationAction(
  formData: FormData,
): Promise<ReviewRegistrationResult> {
  const access = await requirePermission("member.approve");
  if (!access.ok) return { ok: false, error: access.error };
  const parsed = registrationReviewSchema.safeParse({
    registrationId: formData.get("registrationId"),
    reason: formData.get("reason") ?? "",
  });
  if (!parsed.success) {
    return {
      ok: false,
      error: { code: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message ?? "Permohonan tidak valid." },
    };
  }
  const result = await approveRegistration(parsed.data.registrationId, access.userId);
  if (result.ok && result.data?.changed) revalidatePath("/dashboard/registrations");
  return result;
}

export async function rejectRegistrationAction(
  formData: FormData,
): Promise<ReviewRegistrationResult> {
  const access = await requirePermission("member.approve");
  if (!access.ok) return { ok: false, error: access.error };
  const parsed = registrationReviewSchema.safeParse({
    registrationId: formData.get("registrationId"),
    reason: formData.get("reason"),
  });
  if (!parsed.success) {
    return {
      ok: false,
      error: { code: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message ?? "Permohonan tidak valid." },
    };
  }
  const result = await rejectRegistration(
    parsed.data.registrationId,
    parsed.data.reason,
    access.userId,
  );
  if (result.ok && result.data?.changed) revalidatePath("/dashboard/registrations");
  return result;
}
