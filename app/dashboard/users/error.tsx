"use client";

export default function UsersError({ reset }: { reset: () => void }) {
  return (
    <main className="access-control-shell">
      <section className="session-card" role="alert">
        <h1>Daftar pengguna belum dapat dimuat</h1>
        <p className="session-copy">Terjadi kendala saat membaca daftar pengguna. Coba muat ulang halaman.</p>
        <button className="primary-action" type="button" onClick={reset}>Coba lagi</button>
      </section>
    </main>
  );
}
