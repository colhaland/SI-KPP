"use client";

import { useActionState } from "react";
import { updateRolePermissionsAction, type AccessControlActionResult } from "./actions";

type Permission = { id: string; name: string };
const initialState: AccessControlActionResult = { ok: true };

export function RolePermissionForm({
  roleId,
  permissions,
  assignedPermissionIds,
  canManage,
}: {
  roleId: string;
  permissions: Permission[];
  assignedPermissionIds: string[];
  canManage: boolean;
}) {
  const [state, formAction, pending] = useActionState(
    async (_previousState: AccessControlActionResult, formData: FormData) =>
      updateRolePermissionsAction(formData),
    initialState,
  );
  const assigned = new Set(assignedPermissionIds);

  if (!canManage) {
    return permissions.length ? (
      <ul className="role-permission-list">
        {permissions.filter((permission) => assigned.has(permission.id)).map((permission) => (
          <li key={permission.id}>{permission.name}</li>
        ))}
      </ul>
    ) : (
      <p className="field-help">Role ini belum memiliki permission.</p>
    );
  }

  return (
    <form action={formAction} className="role-permission-form">
      <input type="hidden" name="roleId" value={roleId} />
      <fieldset disabled={pending}>
        <legend>Hak akses role</legend>
        {permissions.length === 0 ? (
          <p className="empty-state">Belum ada permission yang bisa diberikan.</p>
        ) : (
          <div className="permission-options">
            {permissions.map((permission) => (
              <label className="permission-option" key={permission.id}>
                <input
                  type="checkbox"
                  name="permissionIds"
                  value={permission.id}
                  defaultChecked={assigned.has(permission.id)}
                />
                <span>{permission.name}</span>
              </label>
            ))}
          </div>
        )}
      </fieldset>
      <label htmlFor={`role-reason-${roleId}`}>Alasan perubahan (opsional)</label>
      <input
        id={`role-reason-${roleId}`}
        name="reason"
        maxLength={500}
        disabled={pending}
      />
      {state.ok && state !== initialState ? (
        <p className="form-success" role="status">Hak akses role berhasil disimpan.</p>
      ) : !state.ok ? (
        <p className="form-error" role="alert">{state.error.message}</p>
      ) : null}
      <button className="primary-action" type="submit" disabled={pending || permissions.length === 0}>
        {pending ? "Menyimpan..." : "Simpan hak akses"}
      </button>
    </form>
  );
}
