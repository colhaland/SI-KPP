import { and, asc, eq, inArray, isNull, sql } from "drizzle-orm";
import { db } from "../../server/db/client";
import {
  auditLogs,
  permissions,
  rolePermissions,
  roles,
  sessions,
  userRoles,
  users,
} from "../../server/db/schema";
import { RBAC_MUTATION_LOCK_KEY } from "../../server/rbac/mutation-lock";
import type { UpdateUserRolesInput } from "./schema";

export type UserManagementResult =
  | { ok: true; data?: { changed: boolean } }
  | {
      ok: false;
      error: {
        code: "NOT_FOUND" | "INVALID_ROLE" | "LAST_ROLE_ADMIN" | "SELF_DEACTIVATION" | "CREDENTIALS_MISSING";
        message: string;
      };
    };

export async function updateUserStatus(
  input: { userId: string; active: boolean; reason: string },
  actorId: string,
): Promise<UserManagementResult> {
  return db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${RBAC_MUTATION_LOCK_KEY}))`);

    const [user] = await tx
      .select({
        id: users.id,
        active: users.active,
        passwordHash: users.passwordHash,
        pinHash: users.pinHash,
      })
      .from(users)
      .where(eq(users.id, input.userId))
      .limit(1);
    if (!user) {
      return {
        ok: false,
        error: { code: "NOT_FOUND", message: "Akun tidak ditemukan." },
      };
    }
    if (user.active === input.active) return { ok: true, data: { changed: false } };
    if (user.id === actorId && !input.active) {
      return {
        ok: false,
        error: {
          code: "SELF_DEACTIVATION",
          message: "Anda tidak dapat menonaktifkan akun sendiri.",
        },
      };
    }
    if (input.active && !user.passwordHash && !user.pinHash) {
      return {
        ok: false,
        error: {
          code: "CREDENTIALS_MISSING",
          message: "Akun belum memiliki kredensial yang dapat digunakan.",
        },
      };
    }

    if (!input.active && user.active) {
      const activeAssignments = await tx
        .select({ userId: userRoles.userId, roleId: userRoles.roleId })
        .from(userRoles)
        .innerJoin(users, eq(users.id, userRoles.userId))
        .where(eq(users.active, true));
      const administratorRoles = await tx
        .select({ roleId: rolePermissions.roleId })
        .from(rolePermissions)
        .innerJoin(permissions, eq(permissions.id, rolePermissions.permissionId))
        .where(eq(permissions.name, "role.manage"));
      const administratorRoleIds = new Set(administratorRoles.map((role) => role.roleId));
      const keepsAdministrator = activeAssignments.some(
        (assignment) => assignment.userId !== user.id && administratorRoleIds.has(assignment.roleId),
      );
      if (!keepsAdministrator) {
        return {
          ok: false,
          error: {
            code: "LAST_ROLE_ADMIN",
            message: "Akun tidak dapat dinonaktifkan karena merupakan satu-satunya pengguna aktif dengan permission role.manage.",
          },
        };
      }
    }

    await tx.update(users).set({ active: input.active }).where(eq(users.id, user.id));
    if (!input.active) {
      await tx
        .update(sessions)
        .set({ revokedAt: new Date() })
        .where(and(eq(sessions.userId, user.id), isNull(sessions.revokedAt)));
    }

    await tx.insert(auditLogs).values({
      userId: actorId,
      action: input.active ? "user.activate" : "user.deactivate",
      entityType: "user",
      entityId: user.id,
      beforeValue: { active: user.active },
      afterValue: { active: input.active },
      reason: input.reason || null,
    });

    return { ok: true, data: { changed: true } };
  });
}

export async function updateUserRoles(
  input: UpdateUserRolesInput,
  actorId: string,
): Promise<UserManagementResult> {
  return db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${RBAC_MUTATION_LOCK_KEY}))`);

    const [user] = await tx
      .select({ id: users.id, active: users.active })
      .from(users)
      .where(eq(users.id, input.userId))
      .limit(1);
    if (!user) {
      return {
        ok: false,
        error: { code: "NOT_FOUND", message: "Akun tidak ditemukan." },
      };
    }

    const requestedRoles = input.roleIds.length
      ? await tx
          .select({ id: roles.id, name: roles.name })
          .from(roles)
          .where(inArray(roles.id, input.roleIds))
          .orderBy(asc(roles.name))
      : [];
    if (requestedRoles.length !== input.roleIds.length) {
      return {
        ok: false,
        error: { code: "INVALID_ROLE", message: "Satu atau lebih role tidak ditemukan." },
      };
    }

    const currentRoles = await tx
      .select({ id: roles.id, name: roles.name })
      .from(userRoles)
      .innerJoin(roles, eq(roles.id, userRoles.roleId))
      .where(eq(userRoles.userId, user.id))
      .orderBy(asc(roles.name));
    const currentIds = new Set(currentRoles.map((role) => role.id));
    const requestedIds = new Set(requestedRoles.map((role) => role.id));
    const unchanged =
      currentIds.size === requestedIds.size &&
      [...currentIds].every((roleId) => requestedIds.has(roleId));
    if (unchanged) return { ok: true, data: { changed: false } };

    const activeAssignments = await tx
      .select({ userId: userRoles.userId, roleId: userRoles.roleId })
      .from(userRoles)
      .innerJoin(users, eq(users.id, userRoles.userId))
      .where(eq(users.active, true));
    const administratorRoles = await tx
      .select({ roleId: rolePermissions.roleId })
      .from(rolePermissions)
      .innerJoin(permissions, eq(permissions.id, rolePermissions.permissionId))
      .where(eq(permissions.name, "role.manage"));
    const administratorRoleIds = new Set(administratorRoles.map((role) => role.roleId));
    const targetKeepsAdministrator =
      user.active && [...requestedIds].some((roleId) => administratorRoleIds.has(roleId));
    const keepsOtherAdministrator = activeAssignments.some(
      (assignment) => assignment.userId !== user.id && administratorRoleIds.has(assignment.roleId),
    );
    const keepsAdministrator = targetKeepsAdministrator || keepsOtherAdministrator;
    if (!keepsAdministrator) {
      return {
        ok: false,
        error: {
          code: "LAST_ROLE_ADMIN",
          message: "Perubahan harus mempertahankan setidaknya satu pengguna aktif dengan permission role.manage.",
        },
      };
    }

    await tx.delete(userRoles).where(eq(userRoles.userId, user.id));
    if (requestedRoles.length) {
      await tx.insert(userRoles).values(
        requestedRoles.map((role) => ({
          userId: user.id,
          roleId: role.id,
        })),
      );
    }

    await tx.insert(auditLogs).values({
      userId: actorId,
      action: "user.update_roles",
      entityType: "user",
      entityId: user.id,
      beforeValue: { roles: currentRoles.map((role) => role.name) },
      afterValue: { roles: requestedRoles.map((role) => role.name) },
      reason: input.reason || null,
    });

    return { ok: true, data: { changed: true } };
  });
}
