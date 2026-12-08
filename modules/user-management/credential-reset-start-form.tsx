"use client";

import { useActionState } from "react";
import {
  startCredentialResetAction,
  type UserManagementActionResult,
} from "./actions";

const initialState: UserManagementActionResult = { ok: true };

export function CredentialResetStartForm({ userId }: { userId: string }) {
  const [state, formAction, pending] = useActionState(
    startCredentialResetAction,
    initialState,
  );

  return (
    <form action={formAction} className="role-permission-form">
      <input type="hidden" name="userId" value={userId} />
      <label className="permission-option">
        <input type="checkbox" name="identityVerified" value="true" required />
        <span>Saya telah memverifikasi identitas pengguna secara langsung.</span>
      </label>
      <label htmlFor={`credential-reset-reason-${userId}`}>Alasan reset (opsional)</label>
      <input
        id={`credential-reset-reason-${userId}`}
        name="reason"
        maxLength={500}
        disabled={pending}
      />
      {state.ok === false ? (
        <p className="form-error" role="alert">{state.error.message}</p>
      ) : null}
      <button className="secondary-action" type="submit" disabled={pending}>
        {pending ? "Memulai reset..." : "Mulai reset PIN/password"}
      </button>
    </form>
  );
}
