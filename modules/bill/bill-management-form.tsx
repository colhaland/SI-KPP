"use client";

import { useActionState, useState } from "react";
import {
  cancelBillAction,
  createBillAction,
  createServiceTariffAction,
  createServiceTypeAction,
  type BillManagementActionResult,
} from "./actions";

type SimpleResult = { ok: true; data?: { changed: boolean } } | { ok: false; error: { code: string; message: string } };

const initialState: SimpleResult = { ok: true };

export function ServiceTypeForm() {
  const [state, formAction, pending] = useActionState(
    async (_previous: SimpleResult, formData: FormData) =>
      createServiceTypeAction(formData),
    initialState,
  );
  return (
    <form action={formAction} className="access-control-form">
      <label htmlFor="service-name">Nama jenis layanan</label>
      <input id="service-name" name="name" maxLength={80} required />
      {state.ok === false ? <p className="form-error" role="alert">{state.error.message}</p> : null}
      {state.ok ? state.data?.changed ? <p className="form-success" role="status">Jenis layanan ditambahkan.</p> : null : null}
      <button className="primary-action" type="submit" disabled={pending}>{pending ? "Menambahkan..." : "Tambah jenis layanan"}</button>
    </form>
  );
}

export function ServiceTariffForm({ services }: { services: { id: string; name: string }[] }) {
  const [state, formAction, pending] = useActionState(
    async (_previous: SimpleResult, formData: FormData) =>
      createServiceTariffAction(formData),
    initialState,
  );
  return (
    <form action={formAction} className="access-control-form">
      <label htmlFor="service-type">Jenis layanan</label>
      <select id="service-type" name="serviceTypeId" required>
        <option value="">Pilih layanan</option>
        {services.map((service) => <option key={service.id} value={service.id}>{service.name}</option>)}
      </select>
      <label htmlFor="service-amount">Tarif (rupiah)</label>
      <input id="service-amount" name="amount" type="number" min="1" step="1" required />
      <label htmlFor="service-effective">Waktu efektif</label>
      <input id="service-effective" name="effectiveFrom" type="datetime-local" required />
      {state.ok === false ? <p className="form-error" role="alert">{state.error.message}</p> : null}
      {state.ok ? state.data?.changed ? <p className="form-success" role="status">Tarif tersimpan sebagai versi baru.</p> : null : null}
      <button className="primary-action" type="submit" disabled={pending}>{pending ? "Menyimpan..." : "Simpan tarif"}</button>
    </form>
  );
}

function createIdempotencyKey() {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function BillCreateForm({ services }: { services: { id: string; name: string }[] }) {
  const [idempotencyKey] = useState(createIdempotencyKey);
  const [state, formAction, pending] = useActionState(
    async (_previous: BillManagementActionResult, formData: FormData) =>
      createBillAction(formData),
    { ok: true, data: { changed: false } } as BillManagementActionResult,
  );
  return (
    <form action={formAction} className="access-control-form">
      <input type="hidden" name="idempotencyKey" value={idempotencyKey} />
      <label htmlFor="bill-customer-code">Kode pelanggan</label>
      <input id="bill-customer-code" name="customerCode" maxLength={32} required />
      <label htmlFor="bill-service">Jenis layanan</label>
      <select id="bill-service" name="serviceTypeId" required>
        <option value="">Pilih layanan</option>
        {services.map((service) => <option key={service.id} value={service.id}>{service.name}</option>)}
      </select>
      <label htmlFor="bill-period">Periode (YYYY-MM)</label>
      <input id="bill-period" name="period" type="month" required />
      <label htmlFor="bill-due-date">Jatuh tempo</label>
      <input id="bill-due-date" name="dueDate" type="date" required />
      {state.ok === false ? <p className="form-error" role="alert">{state.error.message}</p> : null}
      {state.ok ? state.data.changed ? <p className="form-success" role="status">Tagihan berhasil dibuat.</p> : <p className="session-copy">Pengiriman yang sama sudah pernah diproses.</p> : null}
      <button className="primary-action" type="submit" disabled={pending}>{pending ? "Menyimpan..." : "Buat tagihan"}</button>
    </form>
  );
}

export function BillCancelForm({ billId }: { billId: string }) {
  const [state, formAction, pending] = useActionState(
    async (_previous: BillManagementActionResult, formData: FormData) =>
      cancelBillAction(formData),
    { ok: true, data: { changed: false } } as BillManagementActionResult,
  );
  return (
    <form action={formAction} className="access-control-form">
      <input type="hidden" name="billId" value={billId} />
      <label htmlFor={`bill-cancel-${billId}`}>Alasan pembatalan</label>
      <input id={`bill-cancel-${billId}`} name="reason" minLength={10} maxLength={500} required />
      {state.ok === false ? <p className="form-error" role="alert">{state.error.message}</p> : null}
      {state.ok ? state.data.changed ? <p className="form-success" role="status">Tagihan dibatalkan.</p> : null : null}
      <button className="danger-action" type="submit" disabled={pending}>{pending ? "Membatalkan..." : "Batalkan tagihan"}</button>
    </form>
  );
}
