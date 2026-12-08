"use client";

export default function AuditError({ reset }: { reset: () => void }) {
  return (
    <main className="audit-shell">
      <section className="session-card" role="alert">
        <h1>Audit belum dapat dimuat</h1>
        <p className="session-copy">Terjadi kendala saat membaca riwayat. Coba muat ulang halaman.</p>
        <button className="primary-action" type="button" onClick={reset}>Coba lagi</button>
      </section>
    </main>
  );
}
