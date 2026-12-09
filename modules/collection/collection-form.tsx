"use client";

import { useActionState, useState } from "react";
import { createCollectionAction, type CollectionActionResult } from "./actions";

const initialState: CollectionActionResult = {
  ok: false,
  error: { code: "", message: "" },
};

function createIdempotencyKey() {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function CollectionForm({
  wasteTypes,
}: {
  wasteTypes: { id: string; name: string; unit: string }[];
}) {
  const [idempotencyKey] = useState(createIdempotencyKey);
  const [state, formAction, pending] = useActionState(
    async (_previous: CollectionActionResult, formData: FormData) =>
      createCollectionAction(formData),
    initialState,
  );

  return (
    <form action={formAction} className="sign-in-form">
      <input type="hidden" name="idempotencyKey" value={idempotencyKey} />
      <label htmlFor="collectionCustomerCode">Kode pelanggan</label>
      <input id="collectionCustomerCode" name="customerCode" maxLength={32} required disabled={pending} />
      <fieldset className="collection-items">
        <legend>Jenis limbah</legend>
        {wasteTypes.length === 0 ? (
          <p className="session-copy">Belum ada jenis limbah aktif. Pengurus harus menambahkan jenis limbah dan tarif.</p>
        ) : wasteTypes.map((type) => (
          <div className="collection-item" key={type.id}>
            <label htmlFor={`${type.id}_quantity`}>{type.name}</label>
            <input
              id={`${type.id}_quantity`}
              name={`${type.id}_quantity`}
              type="number"
              min="0.001"
              step="0.001"
              inputMode="decimal"
              placeholder={`Kuantitas (${type.unit})`}
              disabled={pending}
            />
          </div>
        ))}
      </fieldset>
      {state.ok ? (
        <p className="form-success" role="status">
          {state.data.changed
            ? `Pengumpulan dicatat. Total kontribusi Rp${state.data.totalContribution.toLocaleString("id-ID")}.`
            : "Pengiriman yang sama sudah pernah dicatat."}
        </p>
      ) : state.error.message ? (
        <p className="form-error" role="alert">{state.error.message}</p>
      ) : null}
      <button className="primary-action sign-in-button" type="submit" disabled={pending || wasteTypes.length === 0}>
        {pending ? "Menyimpan..." : "Catat pengumpulan"}
      </button>
    </form>
  );
}
