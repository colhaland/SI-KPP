"use client";

import { useActionState } from "react";
import { updateUserRolesAction, type UserManagementActionResult } from "./actions";

type Role = { id: string; name: string };
const initialState: UserManagementActionResult = { ok: true };

export function UserRoleForm({
  userId,
  roles,
  assignedRoleIds,
}: {
  userId: string;
  roles: Role[];
  assignedRoleIds: string[];
}) {
  const [state, formAction, pending] = useActionState(
    async (_previousState: UserManagementActionResult, formData: FormData) =>
      updateUserRolesAction(formData),
    initialState,
  );
  const assigned = new Set(assignedRoleIds);

  return (
    <form action={formAction} className="role-permission-form">
      <input type="hidden" name="userId" value={userId} />
      <fieldset disabled={pending}>
        <legend>Role pengguna</legend>
        {roles.length === 0 ? (
          <p className="empty-state">Belum ada role yang tersedia.</p>
        ) : (
          <div className="permission-options">
            {roles.map((role) => (
              <label className="permission-option" key={role.id}>
                <input
                  type="checkbox"
                  name="roleIds"
                  value={role.id}
                  defaultChecked={assigned.has(role.id)}
                />
                <span>{role.name}</span>
              </label>
            ))}
          </div>
        )}
      </fieldset>
      <label htmlFor={`user-role-reason-${userId}`}>Alasan perubahan (opsional)</label>
      <input
        id={`user-role-reason-${userId}`}
        name="reason"
        maxLength={500}
        disabled={pending}
      />
      {state.ok && state !== initialState ? (
        <p className="form-success" role="status">Penugasan role berhasil disimpan.</p>
      ) : !state.ok ? (
        <p className="form-error" role="alert">{state.error.message}</p>
      ) : null}
      <button className="primary-action" type="submit" disabled={pending || roles.length === 0}>
        {pending ? "Menyimpan..." : "Simpan role"}
      </button>
    </form>
  );
}
