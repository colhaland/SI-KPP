"use server";

import { revalidatePath } from "next/cache";
import { requirePermission } from "../../server/rbac/require-permission";
import { updateUserRolesSchema, updateUserStatusSchema } from "./schema";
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
