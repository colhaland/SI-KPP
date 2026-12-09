import { requirePermission } from "../../../server/rbac/require-permission";
import { getBills, getServiceTariffs } from "../../../modules/bill/service";
import { getBillsWithActivePayments, getPayments } from "../../../modules/payment/queries";
import { PaymentForm, PaymentReviewControls } from "../../../modules/payment/payment-forms";
import {
  BillCancelForm,
  BillCreateForm,
  ServiceTariffForm,
  ServiceTypeForm,
} from "../../../modules/bill/bill-management-form";

export default async function BillsPage() {
  const [view, create, verify] = await Promise.all([
    requirePermission("finance.view"),
    requirePermission("finance.create"),
    requirePermission("finance.verify"),
  ]);
  if (!view.ok && !create.ok && !verify.ok) {
    return (
      <main className="session-shell">
        <section className="session-card">
          <h1>Akses tidak tersedia</h1>
          <p className="session-copy">Akun Anda tidak memiliki permission keuangan yang diperlukan untuk halaman ini.</p>
        </section>
      </main>
    );
  }
  const [services, bills, activePaymentBillIds] = await Promise.all([
    getServiceTariffs(),
    getBills(),
    getBillsWithActivePayments(),
  ]);
  const payments = view.ok || verify.ok ? await getPayments() : [];

  return (
    <main className="access-control-shell">
      <header className="configuration-header">
        <a className="text-link" href="/dashboard">Kembali ke Dashboard</a>
        <p className="public-label">Keuangan</p>
        <h1>Tagihan pelanggan</h1>
      </header>
      {create.ok ? (
        <section className="access-control-section" aria-label="Pengaturan layanan dan tagihan">
          <div>
            <h2>Jenis layanan</h2>
            <ServiceTypeForm />
            <div className="role-list">
              {services.map((service) => (
                <article className="role-card" key={service.id}>
                  <h3>{service.name}</h3>
                  {service.tariff ? (
                    <p>Tarif aktif: Rp{service.tariff.amount.toLocaleString("id-ID")}</p>
                  ) : (
                    <p className="form-error">Tarif aktif belum diatur.</p>
                  )}
                </article>
              ))}
            </div>
          </div>
          <div>
            <h2>Versi tarif layanan</h2>
            <ServiceTariffForm services={services} />
          </div>
          <div>
            <h2>Buat tagihan</h2>
            <BillCreateForm services={services} />
          </div>
        </section>
      ) : null}
      <section className="access-control-section" aria-label="Daftar tagihan">
        {bills.length === 0 ? (
          <p className="empty-state">Belum ada tagihan. Buat jenis layanan dan tarif, lalu buat tagihan untuk pelanggan aktif.</p>
        ) : (
          <div className="role-list">
            {bills.map((bill) => (
              <article className="role-card" key={bill.id}>
                <header>
                  <div>
                    <h2>{bill.memberName}</h2>
                    <p className="user-account-id">{bill.customerCode}</p>
                  </div>
                  <span className="role-status">{bill.statusName}</span>
                </header>
                <p>{bill.serviceName} · Periode {bill.period}</p>
                <p>Rp{bill.amount.toLocaleString("id-ID")}</p>
                <p>Jatuh tempo: {bill.dueDate.toLocaleDateString("id-ID", { timeZone: "Asia/Jakarta" })}</p>
                {create.ok &&
                bill.statusCode !== "paid" &&
                bill.statusCode !== "cancelled" &&
                !activePaymentBillIds.has(bill.id) ? (
                  <div className="access-control-section" aria-label="Catat pembayaran">
                    <h3>Catat pembayaran</h3>
                    <PaymentForm billId={bill.id} method="cash" submitter="staff" amount={bill.amount} />
                    <PaymentForm billId={bill.id} method="transfer" submitter="staff" amount={bill.amount} />
                  </div>
                ) : null}
                {create.ok && bill.statusCode !== "paid" && bill.statusCode !== "cancelled" ? (
                  <BillCancelForm billId={bill.id} />
                ) : null}
              </article>
            ))}
          </div>
        )}
      </section>
      {view.ok || verify.ok ? (
        <section className="access-control-section" aria-label="Riwayat pembayaran">
          <h2>Riwayat pembayaran</h2>
          {payments.length === 0 ? (
            <p className="empty-state">Belum ada pembayaran. Pembayaran tagihan akan tercatat di sini.</p>
          ) : (
            <div className="role-list">
              {payments.map((payment) => (
                <article className="role-card" key={payment.id}>
                  <header>
                    <div>
                      <h3>{payment.memberName} · {payment.serviceName}</h3>
                      <p className="user-account-id">{payment.customerCode} · Periode {payment.period}</p>
                    </div>
                    <span className="role-status">{payment.statusName}</span>
                  </header>
                  <p>{payment.method === "cash" ? "Tunai" : "Transfer"} · Rp{payment.amount.toLocaleString("id-ID")}</p>
                  {payment.reference ? <p>Referensi: {payment.reference}</p> : null}
                  <time dateTime={payment.createdAt.toISOString()}>
                    Dikirim {payment.createdAt.toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })}
                  </time>
                  {payment.proofFileKey ? (
                    <a className="text-link" href={`/api/payments/${payment.id}/proof`}>Lihat bukti transfer</a>
                  ) : null}
                  {payment.reason ? <p className="form-error">Catatan: {payment.reason}</p> : null}
                  {verify.ok ? (
                    <PaymentReviewControls
                      paymentId={payment.id}
                      statusCode={payment.statusCode}
                      method={payment.method}
                      canVerify
                    />
                  ) : null}
                </article>
              ))}
            </div>
          )}
        </section>
      ) : null}
    </main>
  );
}
