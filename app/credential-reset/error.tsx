"use client";

export default function CredentialResetError({ reset }: { reset: () => void }) {
  return (
    <main className="session-shell">
      <section className="session-card" role="alert">
        <h1>Reset belum dapat dilanjutkan</h1>
        <p className="session-copy">
          Terjadi kendala saat memeriksa sesi reset. Coba muat ulang atau minta admin memulai ulang.
        </p>
        <button className="secondary-action" type="button" onClick={reset}>Coba lagi</button>
      </section>
    </main>
  );
}
