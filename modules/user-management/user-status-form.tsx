"use client";

import { useActionState } from "react";
import { updateUserStatusAction, type UserManagementActionResult } from "./actions";

const initialState: UserManagementActionResult = { ok: true };

export function UserStatusForm({
  userId,
  active,
}: {
  userId: string;
  active: boolean;
}) {
  const [state, formAction, pending] = useActionState(
    async (_previousState: UserManagementActionResult, formData: FormData) =>
      updateUserStatusAction(formData),
    initialState,
  );

  return (
    <form action={formAction} className="user-status-form">
      <input type="hidden" name="userId" value={userId} />
      <input type="hidden" name="active" value={String(!active)} />
      <label htmlFor={`user-status-reason-${userId}`}>Alasan perubahan status (opsional)</label>
      <input
        id={`user-status-reason-${userId}`}
        name="reason"
        maxLength={500}
        disabled={pending}
      />
      {state.ok && state !== initialState ? (
        <p className="form-success" role="status">Status akun berhasil diperbarui.</p>
      ) : !state.ok ? (
        <p className="form-error" role="alert">{state.error.message}</p>
      ) : null}
      <button
        className={active ? "danger-action" : "primary-action"}
        type="submit"
        disabled={pending}
      >
        {pending ? "Menyimpan..." : active ? "Nonaktifkan akun" : "Aktifkan akun"}
      </button>
    </form>
  );
}
