import { redirect } from "next/navigation";
import { requirePermission } from "../../server/rbac/require-permission";
import { signOutAction } from "../../modules/auth/actions";

export const instant = false;

export default async function DashboardPage() {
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
        <form action={signOutAction}>
          <button className="primary-action sign-in-button" type="submit">Keluar</button>
        </form>
      </section>
    </main>
  );
}
