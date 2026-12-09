import { redirect } from "next/navigation";
import { getCurrentSession } from "../../server/auth/session";
import { signOutAction } from "../../modules/auth/actions";
import { getCustomerForMemberUser } from "../../modules/customer-qr/service";
import { MemberQrCard } from "../../modules/customer-qr/member-qr-card";
import { getMemberPickups } from "../../modules/pickup/service";
import { getMemberCollections } from "../../modules/collection/service";
import { getMemberBillsWithPayments } from "../../modules/payment/queries";
import { PaymentForm } from "../../modules/payment/payment-forms";

export default async function PortalPage() {
  const session = await getCurrentSession();
  if (!session) redirect("/sign-in");
  const customer = await getCustomerForMemberUser(session.user.id);
  const pickupHistory = await getMemberPickups(session.user.id);
  const collectionHistory = await getMemberCollections(session.user.id);
  const billHistory = await getMemberBillsWithPayments(session.user.id);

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
          {billHistory.bills.length === 0 ? (
            <p className="session-copy">Belum ada tagihan layanan untuk pelanggan Anda.</p>
          ) : (
            <ul>
              {billHistory.bills.map((bill) => {
                const latestPayment = billHistory.payments.find((payment) => payment.billId === bill.id);
                const paymentPending = latestPayment?.statusCode === "pending";
                return (
                <li key={bill.id}>
                  <strong>{bill.serviceName}</strong>
                  <span>{bill.statusName} · Periode {bill.period}</span>
                  <p>Rp{bill.amount.toLocaleString("id-ID")}</p>
                  <time dateTime={bill.dueDate.toISOString()}>
                    Jatuh tempo {bill.dueDate.toLocaleDateString("id-ID", { timeZone: "Asia/Jakarta" })}
                  </time>
                  {bill.statusCode !== "paid" && bill.statusCode !== "cancelled" && !paymentPending ? (
                    <>
                      {latestPayment?.statusCode === "rejected" ? (
                        <p className="form-error">Bukti transfer sebelumnya ditolak. Periksa riwayat pembayaran sebelum mengirim ulang.</p>
                      ) : null}
                      <PaymentForm
                        billId={bill.id}
                        method="transfer"
                        submitter="resident"
                        amount={bill.amount}
                      />
                    </>
                  ) : null}
                </li>
                );
              })}
            </ul>
          )}
        </section>
        <section className="pickup-history" aria-label="Riwayat pembayaran">
          <h2>Riwayat pembayaran</h2>
          {billHistory.payments.length === 0 ? (
            <p className="session-copy">Belum ada pembayaran yang tercatat untuk tagihan Anda.</p>
          ) : (
            <ul>
              {billHistory.payments.map((payment) => (
                <li key={payment.id}>
                  <strong>{payment.serviceName} · Rp{payment.amount.toLocaleString("id-ID")}</strong>
                  <span>{payment.method === "cash" ? "Tunai" : "Transfer"} · {payment.statusName} · Periode {payment.period}</span>
                  {payment.reference ? <p>Referensi: {payment.reference}</p> : null}
                  {payment.reason ? <p className="form-error">Catatan: {payment.reason}</p> : null}
                  {payment.proofFileKey ? (
                    <a className="text-link" href={`/api/payments/${payment.id}/proof`}>Lihat bukti transfer</a>
                  ) : null}
                  <time dateTime={payment.createdAt.toISOString()}>
                    {payment.createdAt.toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })}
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
