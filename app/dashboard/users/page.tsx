import { requirePermission } from "../../../server/rbac/require-permission";
import { getUserManagementData } from "../../../modules/user-management/queries";
import { userSearchSchema } from "../../../modules/user-management/schema";
import { CredentialResetStartForm } from "../../../modules/user-management/credential-reset-start-form";
import { UserRoleForm } from "../../../modules/user-management/user-role-form";
import { UserStatusForm } from "../../../modules/user-management/user-status-form";

type UserSearchParams = Promise<Record<string, string | string[] | undefined>>;

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function pageHref(query: string, page: number) {
  const params = new URLSearchParams();
  if (query) params.set("query", query);
  params.set("page", String(page));
  return `/dashboard/users?${params}`;
}

export default async function UsersPage({ searchParams }: { searchParams: UserSearchParams }) {
  const [userAccess, roleAccess] = await Promise.all([
    requirePermission("user.manage"),
    requirePermission("role.manage"),
  ]);
  if (!userAccess.ok) {
    return (
      <main className="session-shell">
        <section className="session-card">
          <h1>Akses tidak tersedia</h1>
          <p className="session-copy">Akun Anda tidak memiliki permission user.manage.</p>
        </section>
      </main>
    );
  }

  const params = await searchParams;
  const parsedFilters = userSearchSchema.safeParse({
    query: firstValue(params.query) ?? "",
    page: firstValue(params.page) ?? "1",
  });
  if (!parsedFilters.success) {
    return (
      <main className="access-control-shell">
        <p className="form-error" role="alert">
          {parsedFilters.error.issues[0]?.message ?? "Filter pengguna tidak valid."}
        </p>
        <a className="text-link" href="/dashboard/users">Kembali ke daftar pengguna</a>
      </main>
    );
  }

  const filters = parsedFilters.data;
  const { users, roles, total, page, pageCount } = await getUserManagementData(filters, roleAccess.ok);

  return (
    <main className="access-control-shell">
      <header className="configuration-header">
        <a className="text-link" href="/dashboard">Kembali ke Dashboard</a>
        <p className="public-label">Administrasi</p>
        <h1>Pengguna</h1>
        <p className="session-copy">
          Atur role untuk akun yang sudah terdaftar. Perubahan akses dicatat di audit.
        </p>
      </header>

      <form className="audit-filters" method="get">
        <div className="audit-filter-field">
          <label htmlFor="user-query">Cari pengguna</label>
          <input
            id="user-query"
            name="query"
            type="search"
            maxLength={120}
            defaultValue={filters.query}
            placeholder="Nama atau ID akun"
          />
        </div>
        <button className="primary-action" type="submit">Cari</button>
        <a className="secondary-action" href="/dashboard/users">Hapus pencarian</a>
      </form>

      <p className="audit-result-count">{total} akun ditemukan</p>
      {users.length === 0 ? (
        <section className="access-control-section" aria-label="Hasil pengguna">
          <p className="empty-state">
            {filters.query
              ? "Tidak ada akun yang cocok. Coba kata pencarian lain."
              : "Belum ada akun yang dapat dikelola."}
          </p>
        </section>
      ) : (
        <section className="access-control-section" aria-label="Daftar pengguna">
          <div className="role-list">
            {users.map((user) => (
              <article className="role-card" key={user.id}>
                <header>
                  <div>
                    <h2>{user.displayName}</h2>
                    <p className="user-account-id">{user.accountId}</p>
                  </div>
                  <span className={user.active ? "role-status" : "role-status role-status-inactive"}>
                    {user.active ? "Aktif" : "Nonaktif"}
                  </span>
                </header>
                <UserStatusForm userId={user.id} active={user.active} />
                <CredentialResetStartForm userId={user.id} />
                {roleAccess.ok ? (
                  <UserRoleForm
                    userId={user.id}
                    roles={roles}
                    assignedRoleIds={user.roleIds}
                  />
                ) : (
                  <p className="field-help">Penugasan role memerlukan permission role.manage.</p>
                )}
              </article>
            ))}
          </div>
          <nav className="audit-pagination" aria-label="Halaman pengguna">
            <span>Halaman {page} dari {pageCount}</span>
            {page > 1 ? (
              <a className="secondary-action" href={pageHref(filters.query, page - 1)}>Sebelumnya</a>
            ) : null}
            {page < pageCount ? (
              <a className="secondary-action" href={pageHref(filters.query, page + 1)}>Berikutnya</a>
            ) : null}
          </nav>
        </section>
      )}
    </main>
  );
}
