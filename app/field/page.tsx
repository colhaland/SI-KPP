import { redirect } from "next/navigation";
import { getCurrentSession } from "../../server/auth/session";
import { requirePermission } from "../../server/rbac/require-permission";
import { signOutAction } from "../../modules/auth/actions";

export const instant = false;

export default async function FieldPage() {
  const permission = await requirePermission("collection.view");
  if (!permission.ok) redirect("/sign-in");
  const session = await getCurrentSession();
  if (!session) redirect("/sign-in");

  return (
    <main className="session-shell">
      <section className="session-card">
        <p className="public-label">Aplikasi Petugas</p>
        <h1>{session.user.displayName}</h1>
        <form action={signOutAction}>
          <button className="primary-action sign-in-button" type="submit">Keluar</button>
        </form>
      </section>
    </main>
  );
}
