import { redirect } from "next/navigation";
import { getCurrentSession } from "../../server/auth/session";
import { requirePermission } from "../../server/rbac/require-permission";
import { signOutAction } from "../../modules/auth/actions";
import { QrScanForm } from "../../modules/customer-qr/qr-scan-form";
import { PickupForm } from "../../modules/pickup/pickup-form";
import { getOfficerPickups, getPickupStatuses } from "../../modules/pickup/service";

export default async function FieldPage() {
  const permission = await requirePermission("collection.create");
  if (!permission.ok) redirect("/sign-in");
  const session = await getCurrentSession();
  if (!session) redirect("/sign-in");
  const [statuses, history] = await Promise.all([
    getPickupStatuses(),
    getOfficerPickups(session.user.id),
  ]);

  return (
    <main className="session-shell">
      <section className="session-card">
        <p className="public-label">Aplikasi Petugas</p>
        <h1>{session.user.displayName}</h1>
        <QrScanForm />
        <PickupForm statuses={statuses} />
        <section className="pickup-history" aria-label="Riwayat pengangkutan">
          <h2>Riwayat terbaru</h2>
          {history.length === 0 ? (
            <p className="session-copy">Belum ada pengangkutan yang dicatat. Langkah berikutnya: pindai atau masukkan kode pelanggan, lalu pilih status.</p>
          ) : (
            <ul>
              {history.map((pickup) => (
                <li key={pickup.id}>
                  <strong>{pickup.customerCode}</strong>
                  <span>{pickup.statusName}</span>
                  {pickup.note ? <p>{pickup.note}</p> : null}
                  <time dateTime={pickup.occurredAt.toISOString()}>
                    {pickup.occurredAt.toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })}
                  </time>
                </li>
              ))}
            </ul>
          )}
        </section>
        <form action={signOutAction}>
          <button className="primary-action sign-in-button" type="submit">Keluar</button>
        </form>
      </section>
    </main>
  );
}
