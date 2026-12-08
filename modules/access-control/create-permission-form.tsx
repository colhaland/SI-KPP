"use client";

import { useActionState } from "react";
import { createPermissionAction, type AccessControlActionResult } from "./actions";

const initialState: AccessControlActionResult = { ok: true };

export function CreatePermissionForm() {
  const [state, formAction, pending] = useActionState(
    async (_previousState: AccessControlActionResult, formData: FormData) =>
      createPermissionAction(formData),
    initialState,
  );

  return (
    <form action={formAction} className="configuration-form access-control-form">
      <label htmlFor="new-permission-name">Permission baru</label>
      <input
        id="new-permission-name"
        name="name"
        maxLength={120}
        aria-describedby="permission-name-help"
        placeholder="contoh: member.approve"
        required
      />
      <p className="field-help" id="permission-name-help">
        Gunakan format domain.action. Permission hanya memberi akses setelah dipakai oleh action atau route yang sesuai.
      </p>
      {state.ok && state !== initialState ? (
        <p className="form-success" role="status">Permission berhasil ditambahkan.</p>
      ) : !state.ok ? (
        <p className="form-error" role="alert">{state.error.message}</p>
      ) : null}
      <button className="primary-action" type="submit" disabled={pending}>
        {pending ? "Menyimpan..." : "Tambah permission"}
      </button>
    </form>
  );
}
