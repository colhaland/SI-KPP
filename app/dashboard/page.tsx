import { Suspense } from "react";
import { redirect } from "next/navigation";
import { requireAnyPermission } from "../../server/rbac/require-permission";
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
  const permission = await requireAnyPermission(
    "configuration.view",
    "report.export",
    "audit.view",
    "role.manage",
    "permission.manage",
    "user.manage",
    "member.approve",
    "waste.view",
    "finance.view",
    "finance.create",
    "finance.verify",
  );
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
        {session.permissions.includes("configuration.view") ? (
          <a className="text-link" href="/dashboard/configuration">Pengaturan sistem</a>
        ) : null}
        {session.permissions.includes("audit.view") ? (
          <a className="text-link" href="/dashboard/audit">Audit aktivitas</a>
        ) : null}
        {session.permissions.includes("role.manage") || session.permissions.includes("permission.manage") ? (
          <a className="text-link" href="/dashboard/access-control">Role dan permission</a>
        ) : null}
        {session.permissions.includes("user.manage") ? (
          <a className="text-link" href="/dashboard/users">Pengguna</a>
        ) : null}
        {session.permissions.includes("member.approve") ? (
          <a className="text-link" href="/dashboard/registrations">Permohonan pendaftaran</a>
        ) : null}
        {session.permissions.includes("waste.view") ? (
          <a className="text-link" href="/dashboard/waste-types">Jenis limbah dan tarif</a>
        ) : null}
        {session.permissions.includes("finance.view") ||
        session.permissions.includes("finance.create") ||
        session.permissions.includes("finance.verify") ? (
          <a className="text-link" href="/dashboard/bills">Tagihan pelanggan</a>
        ) : null}
        <form action={signOutAction}>
          <button className="primary-action sign-in-button" type="submit">Keluar</button>
        </form>
      </section>
    </main>
  );
}
