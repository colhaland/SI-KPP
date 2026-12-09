"use client";

import { useActionState } from "react";
import { createWasteTariffAction, createWasteTypeAction } from "./actions";

type ActionResult = { ok: true } | { ok: false; error: { code: string; message: string } };

export function WasteTypeForm() {
  const [state, formAction, pending] = useActionState(
    async (_previous: ActionResult, formData: FormData) =>
      createWasteTypeAction(formData),
    { ok: true } as ActionResult,
  );
  return (
    <form action={formAction} className="access-control-form">
      <label htmlFor="waste-name">Nama jenis limbah</label>
      <input id="waste-name" name="name" maxLength={80} required />
      <label htmlFor="waste-unit">Satuan</label>
      <select id="waste-unit" name="unit" required>
        <option value="kg">Kilogram (kg)</option>
        <option value="buah">Buah</option>
      </select>
      {state.ok === false ? <p className="form-error" role="alert">{state.error.message}</p> : null}
      <button className="primary-action" type="submit" disabled={pending}>{pending ? "Menambahkan..." : "Tambah jenis limbah"}</button>
    </form>
  );
}

export function WasteTariffForm({
  wasteTypes,
}: {
  wasteTypes: { id: string; name: string }[];
}) {
  const [state, formAction, pending] = useActionState(
    async (_previous: ActionResult, formData: FormData) =>
      createWasteTariffAction(formData),
    { ok: true } as ActionResult,
  );
  return (
    <form action={formAction} className="access-control-form">
      <label htmlFor="waste-type">Jenis limbah</label>
      <select id="waste-type" name="wasteTypeId" required>
        <option value="">Pilih jenis limbah</option>
        {wasteTypes.map((type) => (
          <option key={type.id} value={type.id}>{type.name}</option>
        ))}
      </select>
      <label htmlFor="waste-price">Harga per satuan (rupiah)</label>
      <input id="waste-price" name="pricePerUnit" type="number" min="1" step="1" required />
      <label htmlFor="waste-effective">Waktu efektif</label>
      <input id="waste-effective" name="effectiveFrom" type="datetime-local" required />
      {state.ok === false ? <p className="form-error" role="alert">{state.error.message}</p> : null}
      <button className="primary-action" type="submit" disabled={pending}>{pending ? "Menyimpan..." : "Simpan tarif"}</button>
    </form>
  );
}
