import { redirect } from "next/navigation";
import { getCurrentSession } from "../../server/auth/session";
import { signOutAction } from "../../modules/auth/actions";
import { getCustomerForMemberUser } from "../../modules/customer-qr/service";
import { MemberQrCard } from "../../modules/customer-qr/member-qr-card";

export default async function PortalPage() {
  const session = await getCurrentSession();
  if (!session) redirect("/sign-in");
  const customer = await getCustomerForMemberUser(session.user.id);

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
        <form action={signOutAction}>
          <button className="primary-action sign-in-button" type="submit">Keluar</button>
        </form>
      </section>
    </main>
  );
}
