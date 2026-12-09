import { redirect } from "next/navigation";
import { getCurrentSession } from "../../server/auth/session";
import { signOutAction } from "../../modules/auth/actions";
import { getCustomerForMemberUser } from "../../modules/customer-qr/service";
import { MemberQrCard } from "../../modules/customer-qr/member-qr-card";
import { getMemberPickups } from "../../modules/pickup/service";
import { getMemberCollections } from "../../modules/collection/service";
import { getMemberBills } from "../../modules/bill/service";

export default async function PortalPage() {
  const session = await getCurrentSession();
  if (!session) redirect("/sign-in");
  const customer = await getCustomerForMemberUser(session.user.id);
  const pickupHistory = await getMemberPickups(session.user.id);
  const collectionHistory = await getMemberCollections(session.user.id);
  const billHistory = await getMemberBills(session.user.id);

  return (
    <main className="session-shell">
      <section className="session-card">
        <p className="public-label">Portal Warga</p>
        <h1>{session.user.displayName}</h1>
        {customer ? (
          <MemberQrCard customerCode={customer.customerCode} />
        ) : (
          <p className="session-copy">Data pelanggan belum tersedia. Tunggu persetujuan pendaftaran.</p>
        )}
        <section className="pickup-history" aria-label="Riwayat pengangkutan">
          <h2>Riwayat pengangkutan</h2>
          {pickupHistory.length === 0 ? (
            <p className="session-copy">Belum ada kegiatan pengangkutan yang tercatat untuk pelanggan Anda.</p>
          ) : (
            <ul>
              {pickupHistory.map((pickup) => (
                <li key={pickup.id}>
                  <strong>{pickup.statusName}</strong>
                  {pickup.note ? <p>{pickup.note}</p> : null}
                  <time dateTime={pickup.occurredAt.toISOString()}>
                    {pickup.occurredAt.toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })}
                  </time>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="pickup-history" aria-label="Kontribusi limbah">
          <h2>Riwayat pengumpulan limbah</h2>
          {collectionHistory.length === 0 ? (
            <p className="session-copy">Belum ada kontribusi limbah yang tercatat.</p>
          ) : (
            <ul>
              {collectionHistory.map((collection) => (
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
        <section className="pickup-history" aria-label="Tagihan">
          <h2>Tagihan layanan</h2>
          {billHistory.length === 0 ? (
            <p className="session-copy">Belum ada tagihan layanan untuk pelanggan Anda.</p>
          ) : (
            <ul>
              {billHistory.map((bill) => (
                <li key={bill.id}>
                  <strong>{bill.serviceName}</strong>
                  <span>{bill.statusName} · Periode {bill.period}</span>
                  <p>Rp{bill.amount.toLocaleString("id-ID")}</p>
                  <time dateTime={bill.dueDate.toISOString()}>
                    Jatuh tempo {bill.dueDate.toLocaleDateString("id-ID", { timeZone: "Asia/Jakarta" })}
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
