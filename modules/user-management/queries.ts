import { asc, count, ilike, inArray, or, type SQL } from "drizzle-orm";
import { db } from "../../server/db/client";
import { roles, userRoles, users } from "../../server/db/schema";

const pageSize = 25;

export async function getUserManagementData(
  filters: { query: string; page: number },
  includeRoleAssignments: boolean,
) {
  const whereCondition: SQL | undefined = filters.query
    ? or(
        ilike(users.displayName, `%${filters.query}%`),
        ilike(users.accountId, `%${filters.query}%`),
      )
    : undefined;

  const [{ rows: userRows, total, page, pageCount }, roleRows] = await Promise.all([
    db.transaction(async (tx) => {
      const [countRow] = await tx.select({ total: count() }).from(users).where(whereCondition);
      const totalUsers = countRow?.total ?? 0;
      const pageCount = Math.max(1, Math.ceil(totalUsers / pageSize));
      const currentPage = Math.min(filters.page, pageCount);
      const rows = await tx
        .select({
          id: users.id,
          accountId: users.accountId,
          displayName: users.displayName,
          active: users.active,
        })
        .from(users)
        .where(whereCondition)
        .orderBy(asc(users.displayName), asc(users.accountId))
        .limit(pageSize)
        .offset((currentPage - 1) * pageSize);
      return { rows, total: totalUsers, page: currentPage, pageCount };
    }),
    includeRoleAssignments
      ? db
          .select({ id: roles.id, name: roles.name, active: roles.active })
          .from(roles)
          .orderBy(asc(roles.name))
      : Promise.resolve([] as { id: string; name: string; active: boolean }[]),
  ]);

  const userIds = userRows.map((user) => user.id);
  const assignments = includeRoleAssignments && userIds.length
    ? await db
        .select({ userId: userRoles.userId, roleId: userRoles.roleId })
        .from(userRoles)
        .where(inArray(userRoles.userId, userIds))
    : [];
  const roleIdsByUser = new Map<string, Set<string>>();
  for (const assignment of assignments) {
    const assigned = roleIdsByUser.get(assignment.userId) ?? new Set<string>();
    assigned.add(assignment.roleId);
    roleIdsByUser.set(assignment.userId, assigned);
  }

  return {
    users: userRows.map((user) => ({
      ...user,
      roleIds: [...(roleIdsByUser.get(user.id) ?? [])],
    })),
    roles: roleRows,
    total,
    page,
    pageCount,
  };
}
