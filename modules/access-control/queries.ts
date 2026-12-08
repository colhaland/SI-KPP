import { asc } from "drizzle-orm";
import { db } from "../../server/db/client";
import { permissions, rolePermissions, roles } from "../../server/db/schema";

export async function getAccessControlData(includeRoleAssignments: boolean) {
  const permissionRows = await db
    .select({ id: permissions.id, name: permissions.name })
    .from(permissions)
    .orderBy(asc(permissions.name));
  if (!includeRoleAssignments) return { roles: [], permissions: permissionRows };

  const [roleRows, assignments] = await Promise.all([
    db.select({ id: roles.id, name: roles.name, active: roles.active }).from(roles).orderBy(asc(roles.name)),
    db
      .select({
        roleId: rolePermissions.roleId,
        permissionId: rolePermissions.permissionId,
      })
      .from(rolePermissions),
  ]);

  const permissionIdsByRole = new Map<string, Set<string>>();
  for (const assignment of assignments) {
    const assigned = permissionIdsByRole.get(assignment.roleId) ?? new Set<string>();
    assigned.add(assignment.permissionId);
    permissionIdsByRole.set(assignment.roleId, assigned);
  }

  return {
    roles: roleRows.map((role) => ({
      ...role,
      permissionIds: [...(permissionIdsByRole.get(role.id) ?? [])],
    })),
    permissions: permissionRows,
  };
}
