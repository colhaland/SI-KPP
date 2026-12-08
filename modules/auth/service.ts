import * as argon2 from "argon2";
import { and, count, eq, gte, or } from "drizzle-orm";
import { db } from "../../server/db/client";
import {
  auditLogs,
  loginAttempts,
  permissions,
  rolePermissions,
  userRoles,
  users,
} from "../../server/db/schema";
import { createSession } from "../../server/auth/session";
import type { SignInInput } from "./schema";

export type AuthResult =
  | { ok: true; data: { destination: "/portal" | "/field" | "/dashboard" } }
  | { ok: false; error: { code: string; message: string } };

function destinationForPermissions(permissionNames: string[]) {
  const dashboardPermissions = [
    "configuration.view",
    "report.export",
    "audit.view",
    "role.manage",
    "permission.manage",
    "user.manage",
  ];
  if (dashboardPermissions.some((permission) => permissionNames.includes(permission))) {
    return "/dashboard" as const;
  }
  if (permissionNames.includes("collection.create") || permissionNames.includes("collection.view")) {
    return "/field" as const;
  }
  return "/portal" as const;
}

export async function signIn(input: SignInInput): Promise<AuthResult> {
  const windowStart = new Date(Date.now() - 15 * 60 * 1000);
  const [attemptCount] = await db
    .select({ value: count() })
    .from(loginAttempts)
    .where(
      and(
        eq(loginAttempts.identity, input.identity),
        eq(loginAttempts.success, false),
        gte(loginAttempts.createdAt, windowStart),
      ),
    );

  if ((attemptCount?.value ?? 0) >= 5) {
    return {
      ok: false,
      error: {
        code: "LOGIN_LOCKED",
        message: "Percobaan login terlalu sering. Silakan coba lagi setelah 15 menit.",
      },
    };
  }

  const [user] = await db
    .select()
    .from(users)
    .where(or(eq(users.accountId, input.identity), eq(users.phoneNumber, input.identity)))
    .limit(1);

  let credentialValid = false;
  if (
    user?.active &&
    !(user.credentialResetTokenHash && user.credentialResetExpiresAt &&
      user.credentialResetExpiresAt > new Date())
  ) {
    credentialValid = user.pinHash
      ? await argon2.verify(user.pinHash, input.credential)
      : user.passwordHash
        ? await argon2.verify(user.passwordHash, input.credential)
        : false;
  }


  await db.insert(loginAttempts).values({
    identity: input.identity,
    success: credentialValid,
  });

  if (!user || !credentialValid) {
    return {
      ok: false,
      error: { code: "INVALID_CREDENTIALS", message: "Identitas atau kredensial tidak valid." },
    };
  }

  await db.transaction(async (tx) => {
    await tx.update(users).set({ lastLoginAt: new Date() }).where(eq(users.id, user.id));
    await tx.insert(auditLogs).values({
      userId: user.id,
      action: "auth.sign_in",
      entityType: "session",
      entityId: user.id,
      afterValue: { success: true },
    });
  });

  await createSession(user.id);

  const permissionRows = await db
    .select({ name: permissions.name })
    .from(userRoles)
    .innerJoin(rolePermissions, eq(rolePermissions.roleId, userRoles.roleId))
    .innerJoin(permissions, eq(permissions.id, rolePermissions.permissionId))
    .where(eq(userRoles.userId, user.id));
  const names = [...new Set(permissionRows.map((row) => row.name))];

  return { ok: true, data: { destination: destinationForPermissions(names) } };
}
