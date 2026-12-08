import { getCurrentSession } from "../auth/session";

export type PermissionResult =
  | { ok: true; userId: string }
  | { ok: false; error: { code: "UNAUTHENTICATED" | "FORBIDDEN"; message: string } };

export async function requirePermission(permission: string): Promise<PermissionResult> {
  return requireAnyPermission(permission);
}

export async function requireAnyPermission(...requestedPermissions: string[]): Promise<PermissionResult> {
  const session = await getCurrentSession();
  if (!session) {
    return {
      ok: false,
      error: { code: "UNAUTHENTICATED", message: "Sesi masuk tidak ditemukan atau telah berakhir." },
    };
  }
  if (!requestedPermissions.some((permission) => session.permissions.includes(permission))) {
    return {
      ok: false,
      error: { code: "FORBIDDEN", message: "Anda tidak memiliki akses untuk melakukan tindakan ini." },
    };
  }
  return { ok: true, userId: session.user.id };
}
