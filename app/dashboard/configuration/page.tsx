import { Suspense } from "react";
import { requirePermission } from "../../../server/rbac/require-permission";
import { getConfigurationPageData } from "../../../modules/configuration/queries";
import { SettingVersionForm } from "../../../modules/configuration/setting-version-form";
import ConfigurationLoading from "./loading";

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Jakarta",
});

export default function ConfigurationPage() {
  return (
    <Suspense fallback={<ConfigurationLoading />}>
      <ConfigurationContent />
    </Suspense>
  );
}

async function ConfigurationContent() {
  const permission = await requirePermission("configuration.view");
  if (!permission.ok) {
    return (
      <main className="session-shell">
        <section className="session-card">
          <h1>Akses tidak tersedia</h1>
          <p className="session-copy">Akun Anda tidak memiliki permission untuk melihat konfigurasi.</p>
        </section>
      </main>
    );
  }

  const { entries, canUpdate } = await getConfigurationPageData();

  return (
    <main className="configuration-shell">
      <header className="configuration-header">
        <a className="text-link" href="/dashboard">Kembali ke Dashboard</a>
        <p className="public-label">Pengaturan sistem</p>
        <h1>Konfigurasi</h1>
        <p className="session-copy">
          Nilai disimpan sebagai versi efektif; perubahan tidak menimpa versi sebelumnya.
        </p>
      </header>

      {permission.ok ? (
        <section className="configuration-layout">
          <div className="configuration-list" aria-labelledby="configuration-list-title">
            <h2 id="configuration-list-title">Nilai tersimpan</h2>
            {entries.length === 0 ? (
              <p className="empty-state">
                Belum ada konfigurasi.
                {canUpdate ? " Gunakan panel samping untuk membuat kunci konfigurasi pertama." : ""}
              </p>
            ) : (
              entries.map((entry) => (
                <article className="setting-card" key={entry.key}>
                  <h3>{entry.key}</h3>
                  {entry.versions.map((version) => (
                    <div className="setting-version" key={version.id}>
                      <p className="setting-meta">
                        {version === entry.active
                          ? "Aktif"
                          : entry.upcoming.some((upcoming) => upcoming.id === version.id)
                            ? "Terjadwal"
                            : "Riwayat"}{" "}
                        ·{" "}
                        {dateFormatter.format(version.effectiveFrom)}
                      </p>
                      <pre>{JSON.stringify(version.value, null, 2)}</pre>
                    </div>
                  ))}
                </article>
              ))
            )}
          </div>

          {canUpdate ? (
            <aside className="configuration-editor">
              <h2>Tambahkan versi</h2>
              <SettingVersionForm />
            </aside>
          ) : (
            <p className="empty-state">Anda memiliki akses baca, tetapi tidak memiliki permission untuk mengubah konfigurasi.</p>
          )}
        </section>
      ) : null}
    </main>
  );
}
