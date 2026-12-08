"use client";

import { useActionState, useState } from "react";
import { useRouter } from "next/navigation";
import { signInAction } from "./actions";
import type { AuthResult } from "./service";

const initialState: AuthResult = {
  ok: false,
  error: { code: "", message: "" },
};

export function SignInForm() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [state, formAction] = useActionState(async (_state: AuthResult, formData: FormData) => {
    setSubmitting(true);
    const result = await signInAction({
      identity: String(formData.get("identity") ?? ""),
      credential: String(formData.get("credential") ?? ""),
    });
    setSubmitting(false);
    if (result.ok) {
      router.replace(result.data.destination);
      router.refresh();
    }
    return result;
  }, initialState);

  return (
    <form action={formAction} className="sign-in-form" noValidate>
      <label htmlFor="identity">Identitas akun</label>
      <input id="identity" name="identity" autoComplete="username" required />

      <label htmlFor="credential">PIN atau password</label>
      <input
        id="credential"
        name="credential"
        type="password"
        autoComplete="current-password"
        required
      />

      {state.ok === false && state.error.message ? (
        <p className="form-error" role="alert">
          {state.error.message}
        </p>
      ) : null}

      <button className="primary-action sign-in-button" type="submit" disabled={submitting}>
        {submitting ? "Memproses..." : "Masuk"}
      </button>
    </form>
  );
}
