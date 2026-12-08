import { requirePermission } from "../../../server/rbac/require-permission";
import { listAuditEntries, listAuditExports } from "../../../modules/audit/queries";
import { auditFilterSchema, type AuditFilters } from "../../../modules/audit/schema";
import { AuditExportControl } from "../../../modules/audit/audit-export-control";

type AuditSearchParams = Promise<Record<string, string | string[] | undefined>>;

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Jakarta",
});

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function pageHref(filters: AuditFilters, page: number) {
  const params = new URLSearchParams();
  if (filters.query) params.set("query", filters.query);
  if (filters.from) params.set("from", filters.from);
  if (filters.to) params.set("to", filters.to);
  params.set("page", String(page));
  return `/dashboard/audit?${params}`;
}

function jsonValue(value: unknown) {
  return value == null ? null : JSON.stringify(value, null, 2);
}

export default async function AuditPage({ searchParams }: { searchParams: AuditSearchParams }) {
  const access = await requirePermission("audit.view");
  if (!access.ok) {
    return (
      <main className="session-shell">
        <section className="session-card">
          <h1>Akses audit tidak tersedia</h1>
          <p className="session-copy">Akun Anda tidak memiliki permission untuk melihat audit.</p>
        </section>
      </main>
    );
  }

  const params = await searchParams;
  const parsed = auditFilterSchema.safeParse({
    query: firstValue(params.query) ?? "",
    from: firstValue(params.from) || undefined,
    to: firstValue(params.to) || undefined,
    page: firstValue(params.page) ?? "1",
  });
  if (!parsed.success) {
    return (
      <main className="audit-shell">
        <p className="form-error" role="alert">
          {parsed.error.issues[0]?.message ?? "Filter audit tidak valid."}
        </p>
        <a className="text-link" href="/dashboard/audit">Kembali ke audit</a>
      </main>
    );
  }

  const filters = parsed.data;
  const [result, initialExports] = await Promise.all([
    listAuditEntries(filters),
    listAuditExports(access.userId),
  ]);

  return (
    <main className="audit-shell">
      <header className="audit-header">
        <a className="text-link" href="/dashboard">Kembali ke Dashboard</a>
        <p className="public-label">Pengawasan</p>
        <h1>Audit aktivitas</h1>
        <p className="session-copy">Riwayat perubahan disimpan sebagai catatan baca-saja.</p>
      </header>

      <form className="audit-filters" method="get">
        <div className="audit-filter-field">
          <label htmlFor="audit-query">Pencarian</label>
          <input
            id="audit-query"
            name="query"
            type="search"
            maxLength={120}
            defaultValue={filters.query}
            placeholder="Pengguna, aktivitas, atau data"
          />
        </div>
        <div className="audit-filter-field">
          <label htmlFor="audit-from">Dari tanggal</label>
          <input id="audit-from" name="from" type="date" defaultValue={filters.from} />
        </div>
        <div className="audit-filter-field">
          <label htmlFor="audit-to">Sampai tanggal</label>
          <input id="audit-to" name="to" type="date" defaultValue={filters.to} />
        </div>
        <button className="primary-action" type="submit">Terapkan filter</button>
        <a className="secondary-action" href="/dashboard/audit">Hapus filter</a>
        <AuditExportControl
          filters={filters}
          initialExports={initialExports.map((item) => ({
            ...item,
            createdAt: item.createdAt.toISOString(),
            completedAt: item.completedAt?.toISOString() ?? null,
          }))}
        />
      </form>

      <section aria-label="Hasil audit">
        <p className="audit-result-count">{result.total} aktivitas tercatat</p>
        {result.rows.length === 0 ? (
          <p className="empty-state">Tidak ada aktivitas yang cocok. Ubah rentang tanggal atau pencarian.</p>
        ) : (
          <>
            <div className="audit-table-scroll">
              <table className="audit-table">
                <thead>
                  <tr>
                    <th scope="col">Waktu</th>
                    <th scope="col">Pengguna</th>
                    <th scope="col">Aktivitas</th>
                    <th scope="col">Data</th>
                    <th scope="col">Perubahan</th>
                    <th scope="col">Alasan</th>
                  </tr>
                </thead>
                <tbody>
                  {result.rows.map((row) => (
                    <tr key={row.id}>
                      <td>{dateFormatter.format(row.createdAt)}</td>
                      <td>{row.displayName ?? row.accountId ?? "Pengguna tidak diketahui"}</td>
                      <td>{row.action}</td>
                      <td>
                        <strong>{row.entityType}</strong>
                        {row.entityId ? <span className="audit-entity-id">{row.entityId}</span> : null}
                      </td>
                      <td>
                        {row.beforeValue == null && row.afterValue == null ? (
                          <span className="audit-muted">Tidak ada snapshot</span>
                        ) : (
                          <details>
                            <summary>Lihat perubahan</summary>
                            {row.beforeValue != null ? <pre>Sebelum: {jsonValue(row.beforeValue)}</pre> : null}
                            {row.afterValue != null ? <pre>Sesudah: {jsonValue(row.afterValue)}</pre> : null}
                          </details>
                        )}
                      </td>
                      <td>{row.reason ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <nav className="audit-pagination" aria-label="Halaman audit">
              <span>Halaman {result.page} dari {result.pageCount}</span>
              {result.page > 1 ? (
                <a className="secondary-action" href={pageHref(filters, result.page - 1)}>Sebelumnya</a>
              ) : null}
              {result.page < result.pageCount ? (
                <a className="secondary-action" href={pageHref(filters, result.page + 1)}>Berikutnya</a>
              ) : null}
            </nav>
          </>
        )}
      </section>
    </main>
  );
}
