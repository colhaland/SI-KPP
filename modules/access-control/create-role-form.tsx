"use client";

import { useActionState } from "react";
import { createRoleAction, type AccessControlActionResult } from "./actions";

const initialState: AccessControlActionResult = { ok: true };

export function CreateRoleForm() {
  const [state, formAction, pending] = useActionState(
    async (_previousState: AccessControlActionResult, formData: FormData) =>
      createRoleAction(formData),
    initialState,
  );

  return (
    <form action={formAction} className="configuration-form access-control-form">
      <label htmlFor="new-role-name">Nama role</label>
      <input id="new-role-name" name="name" maxLength={80} required />
      {state.ok && state !== initialState ? (
        <p className="form-success" role="status">Role berhasil dibuat. Atur permission untuk mengaktifkan aksesnya.</p>
      ) : !state.ok ? (
        <p className="form-error" role="alert">{state.error.message}</p>
      ) : null}
      <button className="primary-action" type="submit" disabled={pending}>
        {pending ? "Menyimpan..." : "Buat role"}
      </button>
    </form>
  );
}
