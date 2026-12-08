"use client";

import { useActionState } from "react";
import {
  completeCredentialResetAction,
  type CredentialResetActionResult,
} from "./credential-reset-actions";
import type { CredentialType } from "../../server/auth/credential-reset";

const initialState: CredentialResetActionResult = { ok: true };

export function CredentialResetForm({ credentialType }: { credentialType: CredentialType }) {
  const [state, formAction, pending] = useActionState(
    completeCredentialResetAction,
    initialState,
  );
  const credentialLabel = credentialType === "pin" ? "PIN baru" : "Password baru";
  const credentialInputProps =
    credentialType === "pin"
      ? { inputMode: "numeric" as const, maxLength: 6, autoComplete: "new-password" }
      : { maxLength: 128, autoComplete: "new-password" };

  return (
    <form action={formAction} className="sign-in-form">
      <label htmlFor="credential">{credentialLabel}</label>
      <input
        id="credential"
        name="credential"
        type="password"
        minLength={6}
        required
        {...credentialInputProps}
      />
      <label htmlFor="confirmation">Ulangi {credentialType === "pin" ? "PIN" : "password"}</label>
      <input
        id="confirmation"
        name="confirmation"
        type="password"
        minLength={credentialType === "pin" ? 6 : 1}
        required
        {...credentialInputProps}
      />
      {state.ok === false ? (
        <p className="form-error" role="alert">{state.error.message}</p>
      ) : null}
      <button className="primary-action sign-in-button" type="submit" disabled={pending}>
        {pending ? "Menyimpan..." : "Simpan kredensial baru"}
      </button>
    </form>
  );
}
