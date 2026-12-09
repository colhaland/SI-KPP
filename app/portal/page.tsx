import { redirect } from "next/navigation";
import { getCurrentSession } from "../../server/auth/session";
import { signOutAction } from "../../modules/auth/actions";
import { getCustomerForMemberUser } from "../../modules/customer-qr/service";
import { MemberQrCard } from "../../modules/customer-qr/member-qr-card";
import { getMemberPickups } from "../../modules/pickup/service";

export default async function PortalPage() {
  const session = await getCurrentSession();
  if (!session) redirect("/sign-in");
  const customer = await getCustomerForMemberUser(session.user.id);
  const pickupHistory = await getMemberPickups(session.user.id);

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
        <form action={signOutAction}>
          <button className="primary-action sign-in-button" type="submit">Keluar</button>
        </form>
      </section>
    </main>
  );
}
