import { redirect } from "next/navigation";
import { getCurrentSession } from "../../server/auth/session";
import { requirePermission } from "../../server/rbac/require-permission";
import { signOutAction } from "../../modules/auth/actions";
import { QrScanForm } from "../../modules/customer-qr/qr-scan-form";
import { PickupForm } from "../../modules/pickup/pickup-form";
import { getOfficerPickups, getPickupStatuses } from "../../modules/pickup/service";
import { CollectionForm } from "../../modules/collection/collection-form";
import { getOfficerCollections, getWasteTypes } from "../../modules/collection/service";

export default async function FieldPage() {
  const permission = await requirePermission("collection.create");
  if (!permission.ok) redirect("/sign-in");
  const session = await getCurrentSession();
  if (!session) redirect("/sign-in");
  const [statuses, history, wasteTypes, collections] = await Promise.all([
    getPickupStatuses(),
    getOfficerPickups(session.user.id),
    getWasteTypes(),
    getOfficerCollections(session.user.id),
  ]);

  return (
    <main className="session-shell">
      <section className="session-card">
        <p className="public-label">Aplikasi Petugas</p>
        <h1>{session.user.displayName}</h1>
        <QrScanForm />
        <PickupForm statuses={statuses} />
        <CollectionForm wasteTypes={wasteTypes} />
        <section className="pickup-history" aria-label="Riwayat pengumpulan limbah">
          <h2>Pengumpulan limbah terbaru</h2>
          {collections.length === 0 ? (
            <p className="session-copy">Belum ada pengumpulan limbah yang dicatat.</p>
          ) : (
            <ul>
              {collections.map((collection) => (
                <li key={collection.id}>
                  <strong>Kontribusi Rp{collection.totalContribution.toLocaleString("id-ID")}</strong>
                  <time dateTime={collection.occurredAt.toISOString()}>
                    {collection.occurredAt.toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })}
                  </time>
                </li>
              ))}
            </ul>
          )}
        </section>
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
