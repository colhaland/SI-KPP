"use client";

export default function AccessControlError({ reset }: { reset: () => void }) {
  return (
    <main className="access-control-shell">
      <section className="session-card" role="alert">
        <h1>Hak akses belum dapat dimuat</h1>
        <p className="session-copy">Terjadi kendala saat membaca role dan permission. Coba muat ulang halaman.</p>
        <button className="primary-action" type="button" onClick={reset}>Coba lagi</button>
      </section>
    </main>
  );
}
