import Link from "next/link";
import { CredentialResetForm } from "../../modules/auth/credential-reset-form";
import { getCredentialResetContext } from "../../server/auth/credential-reset";

export default async function CredentialResetPage() {
  const context = await getCredentialResetContext();

  if (!context) {
    return (
      <main className="session-shell">
        <section className="session-card">
          <h1>Sesi reset tidak tersedia</h1>
          <p className="session-copy">
            Sesi reset tidak valid atau telah kedaluwarsa. Minta admin melakukan verifikasi dan
            memulai ulang proses.
          </p>
          <Link className="text-link" href="/sign-in">Kembali ke halaman masuk</Link>
        </section>
      </main>
    );
  }

  return (
    <main className="sign-in-shell">
      <section className="sign-in-card" aria-labelledby="credential-reset-title">
        <p className="public-label">Pemulihan akun</p>
        <h1 id="credential-reset-title">Buat kredensial baru</h1>
        <p className="session-copy">
          Pengurus telah memverifikasi identitas {context.displayName} untuk akun{" "}
          <strong>{context.accountId}</strong>. Pastikan hanya pemilik akun yang memasukkan PIN
          atau password baru pada perangkat ini.
        </p>
        <CredentialResetForm credentialType={context.credentialType} />
      </section>
    </main>
  );
}
