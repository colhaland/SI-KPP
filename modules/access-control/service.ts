import { asc, eq, inArray, sql } from "drizzle-orm";
import { db } from "../../server/db/client";
import {
  auditLogs,
  permissions,
  rolePermissions,
  roles,
  userRoles,
  users,
} from "../../server/db/schema";
import { RBAC_MUTATION_LOCK_KEY } from "../../server/rbac/mutation-lock";
import type {
  CreatePermissionInput,
  CreateRoleInput,
  UpdateRolePermissionsInput,
} from "./schema";

export type AccessControlError = {
  code: "ALREADY_EXISTS" | "NOT_FOUND" | "INVALID_PERMISSION" | "LAST_ROLE_ADMIN";
  message: string;
};

export type AccessControlResult =
  | { ok: true; data?: { changed: boolean } }
  | { ok: false; error: AccessControlError };

export async function createRole(input: CreateRoleInput, userId: string): Promise<AccessControlResult> {
  return db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${`role:${input.name}`}))`);

    const [existing] = await tx.select({ id: roles.id }).from(roles).where(eq(roles.name, input.name)).limit(1);
    if (existing) {
      return {
        ok: false,
        error: { code: "ALREADY_EXISTS", message: "Nama role tersebut sudah digunakan." },
      };
    }

    const [created] = await tx
      .insert(roles)
      .values({ name: input.name })
      .returning({ id: roles.id, name: roles.name, active: roles.active });

    await tx.insert(auditLogs).values({
      userId,
      action: "role.create",
      entityType: "role",
      entityId: created.id,
      afterValue: { name: created.name, active: created.active, permissions: [] },
    });

    return { ok: true };
  });
}

export async function createPermission(
  input: CreatePermissionInput,
  userId: string,
): Promise<AccessControlResult> {
  return db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${`permission:${input.name}`}))`);

    const [existing] = await tx
      .select({ id: permissions.id })
      .from(permissions)
      .where(eq(permissions.name, input.name))
      .limit(1);
    if (existing) {
      return {
        ok: false,
        error: { code: "ALREADY_EXISTS", message: "Permission tersebut sudah tersedia." },
      };
    }

    const [created] = await tx
      .insert(permissions)
      .values({ name: input.name })
      .returning({ id: permissions.id, name: permissions.name });

    await tx.insert(auditLogs).values({
      userId,
      action: "permission.create",
      entityType: "permission",
      entityId: created.id,
      afterValue: { name: created.name },
    });

    return { ok: true };
  });
}

export async function updateRolePermissions(
  input: UpdateRolePermissionsInput,
  userId: string,
): Promise<AccessControlResult> {
  return db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${RBAC_MUTATION_LOCK_KEY}))`);

    const [role] = await tx
      .select({ id: roles.id, name: roles.name })
      .from(roles)
      .where(eq(roles.id, input.roleId))
      .limit(1);
    if (!role) {
      return {
        ok: false,
        error: { code: "NOT_FOUND", message: "Role tidak ditemukan." },
      };
    }

    const requestedPermissions = input.permissionIds.length
      ? await tx
          .select({ id: permissions.id, name: permissions.name })
          .from(permissions)
          .where(inArray(permissions.id, input.permissionIds))
          .orderBy(asc(permissions.name))
      : [];
    if (requestedPermissions.length !== input.permissionIds.length) {
      return {
        ok: false,
        error: { code: "INVALID_PERMISSION", message: "Satu atau lebih permission tidak ditemukan." },
      };
    }

    const currentPermissions = await tx
      .select({ id: permissions.id, name: permissions.name })
      .from(rolePermissions)
      .innerJoin(permissions, eq(permissions.id, rolePermissions.permissionId))
      .where(eq(rolePermissions.roleId, role.id))
      .orderBy(asc(permissions.name));
    const currentIds = new Set(currentPermissions.map((permission) => permission.id));
    const requestedIds = new Set(requestedPermissions.map((permission) => permission.id));
    const unchanged =
      currentIds.size === requestedIds.size &&
      [...currentIds].every((permissionId) => requestedIds.has(permissionId));
    if (unchanged) return { ok: true, data: { changed: false } };

    const userRoleRows = await tx
      .select({ userId: userRoles.userId, roleId: userRoles.roleId })
      .from(userRoles)
      .innerJoin(users, eq(users.id, userRoles.userId))
      .where(eq(users.active, true));
    const rolePermissionRows = await tx
      .select({ roleId: rolePermissions.roleId, name: permissions.name })
      .from(rolePermissions)
      .innerJoin(permissions, eq(permissions.id, rolePermissions.permissionId));
    const namesByRole = new Map<string, Set<string>>();
    for (const assignment of rolePermissionRows) {
      const names = namesByRole.get(assignment.roleId) ?? new Set<string>();
      names.add(assignment.name);
      namesByRole.set(assignment.roleId, names);
    }
    const updatedPermissionNames = new Set(requestedPermissions.map((permission) => permission.name));
    const keepsRoleAdministrator = userRoleRows.some((assignment) => {
      const names =
        assignment.roleId === role.id
          ? updatedPermissionNames
          : namesByRole.get(assignment.roleId) ?? new Set<string>();
      return names.has("role.manage");
    });
    if (!keepsRoleAdministrator) {
      return {
        ok: false,
        error: {
          code: "LAST_ROLE_ADMIN",
          message: "Perubahan harus mempertahankan setidaknya satu pengguna aktif dengan permission role.manage.",
        },
      };
    }

    await tx.delete(rolePermissions).where(eq(rolePermissions.roleId, role.id));
    if (requestedPermissions.length) {
      await tx.insert(rolePermissions).values(
        requestedPermissions.map((permission) => ({
          roleId: role.id,
          permissionId: permission.id,
        })),
      );
    }

    await tx.insert(auditLogs).values({
      userId,
      action: "role.update_permissions",
      entityType: "role",
      entityId: role.id,
      beforeValue: { permissions: currentPermissions.map((permission) => permission.name) },
      afterValue: { permissions: requestedPermissions.map((permission) => permission.name) },
      reason: input.reason || null,
    });

    return { ok: true, data: { changed: true } };
  });
}
