"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { revokeCurrentSession } from "../../server/auth/session";
import { setCredentialResetCookie } from "../../server/auth/credential-reset";
import { requirePermission } from "../../server/rbac/require-permission";
import { startCredentialResetSchema } from "../auth/credential-reset-schema";
import { updateUserRolesSchema, updateUserStatusSchema } from "./schema";
import { startCredentialReset } from "./credential-reset-service";
import { updateUserRoles, updateUserStatus } from "./service";

export type UserManagementActionResult =
  | { ok: true; data?: { changed: boolean } }
  | { ok: false; error: { code: string; message: string } };

function getValidationError(message: string): UserManagementActionResult {
  return { ok: false, error: { code: "VALIDATION_ERROR", message } };
}

export async function updateUserStatusAction(formData: FormData): Promise<UserManagementActionResult> {
  const access = await requirePermission("user.manage");
  if (!access.ok) return { ok: false, error: access.error };

  const parsed = updateUserStatusSchema.safeParse({
    userId: formData.get("userId"),
    active: formData.get("active"),
    reason: formData.get("reason") ?? "",
  });
  if (!parsed.success) {
    return getValidationError(parsed.error.issues[0]?.message ?? "Status akun tidak valid.");
  }

  const result = await updateUserStatus(parsed.data, access.userId);
  if (result.ok && result.data?.changed) revalidatePath("/dashboard/users");
  return result;
}

export async function updateUserRolesAction(formData: FormData): Promise<UserManagementActionResult> {
  const [userAccess, roleAccess] = await Promise.all([
    requirePermission("user.manage"),
    requirePermission("role.manage"),
  ]);
  if (!userAccess.ok) return { ok: false, error: userAccess.error };
  if (!roleAccess.ok) return { ok: false, error: roleAccess.error };

  const parsed = updateUserRolesSchema.safeParse({
    userId: formData.get("userId"),
    roleIds: formData.getAll("roleIds"),
    reason: formData.get("reason") ?? "",
  });
  if (!parsed.success) {
    return getValidationError(parsed.error.issues[0]?.message ?? "Penugasan role tidak valid.");
  }

  const result = await updateUserRoles(parsed.data, userAccess.userId);
  if (result.ok && result.data?.changed) revalidatePath("/dashboard/users");
  return result;
}

export async function startCredentialResetAction(
  _previousState: UserManagementActionResult,
  formData: FormData,
): Promise<UserManagementActionResult> {
  const access = await requirePermission("user.manage");
  if (!access.ok) return { ok: false, error: access.error };

  const parsed = startCredentialResetSchema.safeParse({
    userId: formData.get("userId"),
    identityVerified: formData.get("identityVerified"),
    reason: formData.get("reason") ?? "",
  });
  if (!parsed.success) {
    return getValidationError(parsed.error.issues[0]?.message ?? "Permintaan reset tidak valid.");
  }

  const result = await startCredentialReset(parsed.data, access.userId);
  if (!result.ok) return result;

  await setCredentialResetCookie(result.data.token, result.data.expiresAt);
  await revokeCurrentSession();
  redirect("/credential-reset");
}
