import { Suspense } from "react";
import { redirect } from "next/navigation";
import { requirePermission } from "../../server/rbac/require-permission";
import { signOutAction } from "../../modules/auth/actions";
import DashboardLoading from "./loading";

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <DashboardContent />
    </Suspense>
  );
}

async function DashboardContent() {
  const permission = await requirePermission("configuration.view");
  if (!permission.ok) redirect("/sign-in");

  const { getCurrentSession } = await import("../../server/auth/session");
  const session = await getCurrentSession();
  if (!session) redirect("/sign-in");

  return (
    <main className="session-shell">
      <section className="session-card">
        <p className="public-label">Dashboard Pengurus</p>
        <h1>{session.user.displayName}</h1>
        <p className="session-copy">Sesi aktif dengan {session.permissions.length} permission.</p>
        <a className="text-link" href="/dashboard/configuration">Pengaturan sistem</a>
        {session.permissions.includes("audit.view") ? (
          <a className="text-link" href="/dashboard/audit">Audit aktivitas</a>
        ) : null}
        {session.permissions.includes("role.manage") || session.permissions.includes("permission.manage") ? (
          <a className="text-link" href="/dashboard/access-control">Role dan permission</a>
        ) : null}
        {session.permissions.includes("user.manage") && session.permissions.includes("role.manage") ? (
          <a className="text-link" href="/dashboard/users">Pengguna</a>
        ) : null}
        <form action={signOutAction}>
          <button className="primary-action sign-in-button" type="submit">Keluar</button>
        </form>
      </section>
    </main>
  );
}
