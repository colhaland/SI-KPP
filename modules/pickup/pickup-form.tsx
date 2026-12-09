"use client";

import { useActionState, useState } from "react";
import { createPickupAction, type PickupActionResult } from "./actions";

const initialState: PickupActionResult = {
  ok: false,
  error: { code: "", message: "" },
};

function createIdempotencyKey() {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function PickupForm({
  statuses,
  initialCustomerCode,
}: {
  statuses: { id: string; name: string }[];
  initialCustomerCode?: string;
}) {
  const [idempotencyKey] = useState(createIdempotencyKey);
  const [state, formAction, pending] = useActionState(
    async (_previous: PickupActionResult, formData: FormData) =>
      createPickupAction(formData),
    initialState,
  );

  return (
    <form action={formAction} className="sign-in-form">
      <input type="hidden" name="idempotencyKey" value={idempotencyKey} />
      <label htmlFor="customerCode">Kode pelanggan</label>
      <input
        id="customerCode"
        name="customerCode"
        defaultValue={initialCustomerCode ?? ""}
        maxLength={32}
        required
        disabled={pending}
      />
      <label htmlFor="statusId">Status pengangkutan</label>
      <select id="statusId" name="statusId" required disabled={pending}>
        <option value="">Pilih status</option>
        {statuses.map((status) => (
          <option key={status.id} value={status.id}>{status.name}</option>
        ))}
      </select>
      <label htmlFor="pickupNote">Catatan</label>
      <textarea id="pickupNote" name="note" maxLength={500} rows={3} disabled={pending} />
      {state.ok ? (
        <p className="form-success" role="status">
          {state.data.changed
            ? "Pengangkutan berhasil dicatat."
            : "Pengiriman yang sama sudah pernah dicatat."}
        </p>
      ) : state.error.message ? (
        <p className="form-error" role="alert">{state.error.message}</p>
      ) : null}
      <button className="primary-action sign-in-button" type="submit" disabled={pending}>
        {pending ? "Menyimpan..." : "Catat pengangkutan"}
      </button>
    </form>
  );
}
