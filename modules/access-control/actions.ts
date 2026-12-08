"use server";

import { revalidatePath } from "next/cache";
import { requirePermission } from "../../server/rbac/require-permission";
import { createPermission, createRole, updateRolePermissions } from "./service";
import {
  createPermissionSchema,
  createRoleSchema,
  updateRolePermissionsSchema,
} from "./schema";

export type AccessControlActionResult =
  | { ok: true; data?: { changed: boolean } }
  | { ok: false; error: { code: string; message: string } };

function getValidationError(message: string): AccessControlActionResult {
  return { ok: false, error: { code: "VALIDATION_ERROR", message } };
}

export async function createRoleAction(formData: FormData): Promise<AccessControlActionResult> {
  const access = await requirePermission("role.manage");
  if (!access.ok) return { ok: false, error: access.error };

  const parsed = createRoleSchema.safeParse({ name: formData.get("name") });
  if (!parsed.success) return getValidationError(parsed.error.issues[0]?.message ?? "Nama role tidak valid.");

  const result = await createRole(parsed.data, access.userId);
  if (result.ok) revalidatePath("/dashboard/access-control");
  return result;
}

export async function createPermissionAction(
  formData: FormData,
): Promise<AccessControlActionResult> {
  const access = await requirePermission("permission.manage");
  if (!access.ok) return { ok: false, error: access.error };

  const parsed = createPermissionSchema.safeParse({ name: formData.get("name") });
  if (!parsed.success) {
    return getValidationError(parsed.error.issues[0]?.message ?? "Nama permission tidak valid.");
  }

  const result = await createPermission(parsed.data, access.userId);
  if (result.ok) revalidatePath("/dashboard/access-control");
  return result;
}

export async function updateRolePermissionsAction(
  formData: FormData,
): Promise<AccessControlActionResult> {
  const access = await requirePermission("role.manage");
  if (!access.ok) return { ok: false, error: access.error };

  const parsed = updateRolePermissionsSchema.safeParse({
    roleId: formData.get("roleId"),
    permissionIds: formData.getAll("permissionIds"),
    reason: formData.get("reason") ?? "",
  });
  if (!parsed.success) {
    return getValidationError(parsed.error.issues[0]?.message ?? "Hak akses role tidak valid.");
  }

  const result = await updateRolePermissions(parsed.data, access.userId);
  if (result.ok && result.data?.changed) revalidatePath("/dashboard/access-control");
  return result;
}
