"use client";

export default function PortalError({ reset }: { reset: () => void }) {
  return (
    <main className="session-shell">
      <section className="session-card" role="alert">
        <h1>Portal Warga belum dapat dibuka</h1>
        <p className="session-copy">Data layanan atau pembayaran belum dapat dimuat. Coba muat ulang halaman.</p>
        <button className="secondary-action" type="button" onClick={reset}>Coba lagi</button>
      </section>
    </main>
  );
}
