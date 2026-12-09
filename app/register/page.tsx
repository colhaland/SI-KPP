import Link from "next/link";
import { RegistrationForm } from "../../modules/registration/registration-form";
import { getRegistrationStatus } from "../../modules/registration/service";

type RegistrationSearchParams = Promise<Record<string, string | string[] | undefined>>;

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: RegistrationSearchParams;
}) {
  const params = await searchParams;
  const phoneNumber = (firstValue(params.phone) ?? "").trim();
  const statuses = phoneNumber
    ? await getRegistrationStatus(phoneNumber)
    : [];

  return (
    <main className="sign-in-shell">
      <section className="sign-in-card" aria-labelledby="registration-title">
        <p className="public-label">Portal Warga</p>
        <h1 id="registration-title">Daftar sebagai warga</h1>
        <RegistrationForm />
        <section className="registration-status" aria-label="Status permohonan">
          <h2>Periksa status</h2>
          <form method="get" className="sign-in-form">
            <label htmlFor="phone">Nomor telepon</label>
            <input id="phone" name="phone" type="tel" defaultValue={phoneNumber} required />
            <button className="secondary-action" type="submit">Periksa</button>
          </form>
          {phoneNumber ? (
            statuses.length === 0 ? (
              <p className="session-copy">Belum ada permohonan dengan nomor telepon tersebut.</p>
            ) : (
              <ul className="registration-status-list">
                {statuses.map((status) => (
                  <li key={status.id}>
                    <strong>{status.status === "pending"
                      ? "Menunggu pemeriksaan"
                      : status.status === "approved"
                        ? "Disetujui"
                        : "Ditolak"}</strong>
                    {status.reason ? <p>{status.reason}</p> : null}
                  </li>
                ))}
              </ul>
            )
          ) : null}
        </section>
        <Link className="text-link" href="/sign-in">Sudah punya akun? Masuk</Link>
      </section>
    </main>
  );
}
