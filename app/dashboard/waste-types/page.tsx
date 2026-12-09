import { requirePermission } from "../../../server/rbac/require-permission";
import { getWasteTypeTariffs } from "../../../modules/collection/service";
import { WasteTariffForm, WasteTypeForm } from "../../../modules/collection/waste-management-form";

export default async function WasteTypesPage() {
  const [view, create, update] = await Promise.all([
    requirePermission("waste.view"),
    requirePermission("waste.create"),
    requirePermission("waste.update"),
  ]);
  if (!view.ok) {
    return (
      <main className="session-shell">
        <section className="session-card">
          <h1>Akses tidak tersedia</h1>
          <p className="session-copy">Akun Anda tidak memiliki permission waste.view.</p>
        </section>
      </main>
    );
  }
  const wasteTypes = await getWasteTypeTariffs();

  return (
    <main className="access-control-shell">
      <header className="configuration-header">
        <a className="text-link" href="/dashboard">Kembali ke Dashboard</a>
        <p className="public-label">Pengaturan limbah</p>
        <h1>Jenis limbah dan tarif</h1>
      </header>
      <section className="access-control-section">
        {wasteTypes.length === 0 ? (
          <p className="empty-state">Belum ada jenis limbah. Tambahkan jenis limbah dan tarif agar petugas dapat mencatat pengumpulan.</p>
        ) : (
          <div className="role-list">
            {wasteTypes.map((type) => (
              <article className="role-card" key={type.id}>
                <h2>{type.name}</h2>
                <p className="session-copy">Satuan: {type.unit}</p>
                {type.tariff ? (
                  <p>Harga aktif: Rp{type.tariff.pricePerUnit.toLocaleString("id-ID")} per {type.unit}</p>
                ) : (
                  <p className="form-error">Tarif aktif belum diatur.</p>
                )}
              </article>
            ))}
          </div>
        )}
        {create.ok ? (
          <div>
            <h2>Jenis limbah baru</h2>
            <WasteTypeForm />
          </div>
        ) : null}
        {update.ok ? (
          <div>
            <h2>Versi tarif baru</h2>
            <WasteTariffForm wasteTypes={wasteTypes} />
          </div>
        ) : null}
      </section>
    </main>
  );
}
