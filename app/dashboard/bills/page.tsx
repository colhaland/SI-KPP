import { requirePermission } from "../../../server/rbac/require-permission";
import { getBills, getServiceTariffs } from "../../../modules/bill/service";
import {
  BillCancelForm,
  BillCreateForm,
  ServiceTariffForm,
  ServiceTypeForm,
} from "../../../modules/bill/bill-management-form";

export default async function BillsPage() {
  const [view, create] = await Promise.all([
    requirePermission("finance.view"),
    requirePermission("finance.create"),
  ]);
  if (!view.ok && !create.ok) {
    return (
      <main className="session-shell">
        <section className="session-card">
          <h1>Akses tidak tersedia</h1>
          <p className="session-copy">Akun Anda tidak memiliki permission finance.view atau finance.create.</p>
        </section>
      </main>
    );
  }
  const [services, bills] = await Promise.all([
    getServiceTariffs(),
    getBills(),
  ]);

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
                {create.ok && bill.statusCode !== "paid" && bill.statusCode !== "cancelled" ? (
                  <BillCancelForm billId={bill.id} />
                ) : null}
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
