import { requirePermission } from "../../../server/rbac/require-permission";
import { getPendingRegistrations } from "../../../modules/registration/service";
import { RegistrationReviewForm } from "../../../modules/registration/registration-review-form";

export default async function RegistrationsPage() {
  const access = await requirePermission("member.approve");
  if (!access.ok) {
    return (
      <main className="session-shell">
        <section className="session-card">
          <h1>Akses tidak tersedia</h1>
          <p className="session-copy">Akun Anda tidak memiliki permission member.approve.</p>
        </section>
      </main>
    );
  }

  const registrations = await getPendingRegistrations();

  return (
    <main className="access-control-shell">
      <header className="configuration-header">
        <a className="text-link" href="/dashboard">Kembali ke Dashboard</a>
        <p className="public-label">Administrasi warga</p>
        <h1>Permohonan pendaftaran</h1>
        <p className="session-copy">
          Periksa identitas dan alamat sebelum menyetujui permohonan.
        </p>
      </header>

      {registrations.length === 0 ? (
        <section className="access-control-section" aria-label="Permohonan pendaftaran">
          <p className="empty-state">
            Tidak ada permohonan menunggu pemeriksaan. Permohonan baru akan muncul di halaman ini.
          </p>
        </section>
      ) : (
        <section className="access-control-section" aria-label="Daftar permohonan">
          <div className="role-list">
            {registrations.map((registration) => (
              <article className="role-card" key={registration.id}>
                <header>
                  <div>
                    <h2>{registration.displayName}</h2>
                    <p className="user-account-id">{registration.phoneNumber}</p>
                  </div>
                </header>
                <p className="session-copy">{registration.address}</p>
                <RegistrationReviewForm registrationId={registration.id} />
              </article>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
