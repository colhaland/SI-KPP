"use client";

import { useActionState, useState } from "react";
import {
  createRegistrationAction,
  type CreateRegistrationActionResult,
} from "./actions";

const initialState: CreateRegistrationActionResult = { ok: true, data: { registrationId: "" } };

function createIdempotencyKey() {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function RegistrationForm() {
  const [idempotencyKey] = useState(createIdempotencyKey);
  const [state, formAction, pending] = useActionState(
    createRegistrationAction,
    initialState,
  );

  return (
    <form action={formAction} className="sign-in-form">
      <input type="hidden" name="idempotencyKey" value={idempotencyKey} />
      <label htmlFor="displayName">Nama lengkap</label>
      <input id="displayName" name="displayName" maxLength={120} required />
      <label htmlFor="phoneNumber">Nomor telepon</label>
      <input
        id="phoneNumber"
        name="phoneNumber"
        type="tel"
        autoComplete="tel"
        placeholder="081234567890"
        maxLength={24}
        required
      />
      <label htmlFor="address">Alamat rumah</label>
      <textarea
        id="address"
        name="address"
        minLength={10}
        maxLength={500}
        rows={3}
        required
      />
      <label htmlFor="pin">PIN 6 digit</label>
      <input
        id="pin"
        name="pin"
        type="password"
        inputMode="numeric"
        minLength={6}
        maxLength={6}
        autoComplete="new-password"
        required
      />
      <label htmlFor="confirmation">Ulangi PIN</label>
      <input
        id="confirmation"
        name="confirmation"
        type="password"
        inputMode="numeric"
        minLength={6}
        maxLength={6}
        autoComplete="new-password"
        required
      />
      {state.ok ? (
        state.data.registrationId ? (
          <p className="form-success" role="status">
            Permohonan terkirim. Catat nomor telepon untuk memeriksa status.
          </p>
        ) : null
      ) : (
        <p className="form-error" role="alert">{state.error.message}</p>
      )}
      <button className="primary-action sign-in-button" type="submit" disabled={pending}>
        {pending ? "Mengirim..." : "Kirim permohonan"}
      </button>
    </form>
  );
}
