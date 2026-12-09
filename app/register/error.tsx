"use client";

export default function RegistrationError({ reset }: { reset: () => void }) {
  return (
    <main className="session-shell">
      <section className="session-card" role="alert">
        <h1>Pendaftaran belum dapat dibuka</h1>
        <p className="session-copy">Terjadi kendala koneksi atau data. Coba muat ulang formulir.</p>
        <button className="secondary-action" type="button" onClick={reset}>Coba lagi</button>
      </section>
    </main>
  );
}
