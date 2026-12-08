"use client";

import { useActionState } from "react";
import { createSettingVersionAction, type SettingActionResult } from "./actions";

const initialState: SettingActionResult = { ok: true };

function getJakartaDateTimeValue() {
  const parts = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date());
  return parts.replace(" ", "T");
}

export function SettingVersionForm() {
  const [state, formAction, pending] = useActionState(
    async (_previousState: SettingActionResult, formData: FormData) =>
      createSettingVersionAction(formData),
    initialState,
  );

  return (
    <form action={formAction} className="configuration-form">
      <label htmlFor="setting-key">Kunci konfigurasi</label>
      <input id="setting-key" name="key" maxLength={120} required />

      <label htmlFor="setting-value">Nilai (format JSON)</label>
      <textarea
        id="setting-value"
        name="value"
        rows={5}
        maxLength={10000}
        aria-describedby="setting-value-help"
        required
      />
      <p className="field-help" id="setting-value-help">
        Teks harus ditulis dalam tanda kutip; angka, boolean, objek, dan array mengikuti format JSON.
      </p>

      <label htmlFor="effective-from">Berlaku mulai (waktu Asia/Jakarta)</label>
      <input
        id="effective-from"
        name="effectiveFrom"
        type="datetime-local"
        defaultValue={getJakartaDateTimeValue()}
        required
      />

      <label htmlFor="setting-reason">Alasan perubahan (opsional)</label>
      <textarea id="setting-reason" name="reason" rows={2} maxLength={500} />

      {!state.ok ? (
        <p className="form-error" role="alert">
          {state.error.message}
        </p>
      ) : state.ok && state !== initialState ? (
        <p className="form-success" role="status">
          Versi konfigurasi berhasil disimpan.
        </p>
      ) : null}

      <button className="primary-action sign-in-button" type="submit" disabled={pending}>
        {pending ? "Menyimpan..." : "Simpan versi"}
      </button>
    </form>
  );
}
