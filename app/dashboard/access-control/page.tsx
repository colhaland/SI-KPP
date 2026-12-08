import { requirePermission } from "../../../server/rbac/require-permission";
import { getAccessControlData } from "../../../modules/access-control/queries";
import { CreatePermissionForm } from "../../../modules/access-control/create-permission-form";
import { CreateRoleForm } from "../../../modules/access-control/create-role-form";
import { RolePermissionForm } from "../../../modules/access-control/role-permission-form";

export default async function AccessControlPage() {
  const roleAccess = await requirePermission("role.manage");
  const permissionAccess = await requirePermission("permission.manage");
  if (!roleAccess.ok && !permissionAccess.ok) {
    return (
      <main className="session-shell">
        <section className="session-card">
          <h1>Akses tidak tersedia</h1>
          <p className="session-copy">Akun Anda tidak memiliki permission untuk mengelola hak akses.</p>
        </section>
      </main>
    );
  }

  const { roles, permissions } = await getAccessControlData(roleAccess.ok);

  return (
    <main className="access-control-shell">
      <header className="configuration-header">
        <a className="text-link" href="/dashboard">Kembali ke Dashboard</a>
        <p className="public-label">Administrasi</p>
        <h1>Role dan permission</h1>
        <p className="session-copy">
          Atur akses berdasarkan role. Setiap perubahan penting dicatat di audit.
        </p>
      </header>

      <div className="access-control-layout">
        {roleAccess.ok ? (
          <section className="access-control-section" aria-labelledby="roles-heading">
            <div className="access-control-section-header">
              <div>
                <p className="public-label">Penugasan akses</p>
                <h2 id="roles-heading">Role</h2>
              </div>
              <CreateRoleForm />
            </div>

            {roles.length === 0 ? (
              <p className="empty-state">Belum ada role. Buat role terlebih dahulu untuk mengatur akses.</p>
            ) : (
              <div className="role-list">
                {roles.map((role) => (
                  <article className="role-card" key={role.id}>
                    <header>
                      <h3>{role.name}</h3>
                      <span className={role.active ? "role-status" : "role-status role-status-inactive"}>
                        {role.active ? "Aktif" : "Nonaktif"}
                      </span>
                    </header>
                    <RolePermissionForm
                      roleId={role.id}
                      permissions={permissions}
                      assignedPermissionIds={role.permissionIds}
                      canManage={roleAccess.ok}
                    />
                  </article>
                ))}
              </div>
            )}
          </section>
        ) : null}

        <section className="access-control-section" aria-labelledby="permissions-heading">
          <div className="access-control-section-header">
            <div>
              <p className="public-label">Katalog</p>
              <h2 id="permissions-heading">Permission</h2>
            </div>
            {permissionAccess.ok ? <CreatePermissionForm /> : null}
          </div>

          {permissions.length === 0 ? (
            <p className="empty-state">Belum ada permission. Tambahkan permission dengan format domain.action.</p>
          ) : (
            <ul className="permission-catalog">
              {permissions.map((permission) => (
                <li key={permission.id}>{permission.name}</li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
