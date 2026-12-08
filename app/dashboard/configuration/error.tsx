"use client";

export default function ConfigurationError({ reset }: { reset: () => void }) {
  return (
    <main className="configuration-shell">
      <section className="session-card" role="alert">
        <h1>Konfigurasi belum dapat dimuat</h1>
        <p className="session-copy">Terjadi kendala saat membaca data. Coba muat ulang halaman.</p>
        <button className="primary-action" type="button" onClick={reset}>
          Coba lagi
        </button>
      </section>
    </main>
  );
}
