export default function Home() {
  return (
    <main className="public-shell">
      <section className="public-card" aria-labelledby="page-title">
        <p className="public-label">Sistem Informasi KPP</p>
        <h1 id="page-title">Pengelolaan KPP yang terintegrasi</h1>
        <p className="public-copy">
          Administrasi, operasional lapangan, pelayanan warga, dan pengawasan dalam satu ekosistem.
        </p>
        <a className="primary-action" href="/sign-in">
          Masuk ke SI-KPP
        </a>
        <a className="secondary-action" href="/register">
          Daftar sebagai warga
        </a>
      </section>
    </main>
  );
}
