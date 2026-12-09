"use client";

import { useActionState, useState } from "react";
import {
  cancelPaymentAction,
  recordPaymentAction,
  rejectPaymentAction,
  submitResidentTransferAction,
  verifyPaymentAction,
} from "./actions";
import type { PaymentActionResult } from "./service";

const initialState: PaymentActionResult = { ok: true, data: { changed: false } };

function createIdempotencyKey() {
  return crypto.randomUUID().replaceAll("-", "");
}

export function PaymentForm({
  billId,
  method,
  submitter,
  amount,
}: {
  billId: string;
  method: "cash" | "transfer";
  submitter: "staff" | "resident";
  amount: number;
}) {
  const [idempotencyKey] = useState(createIdempotencyKey);
  const action = submitter === "resident" ? submitResidentTransferAction : recordPaymentAction;
  const [state, formAction, pending] = useActionState(
    async (_previous: PaymentActionResult, formData: FormData) => action(formData),
    initialState,
  );
  const formId = `payment-${submitter}-${method}-${billId}`;

  return (
    <form action={formAction} className="access-control-form">
      <input type="hidden" name="idempotencyKey" value={idempotencyKey} />
      <input type="hidden" name="billId" value={billId} />
      {submitter === "staff" ? <input type="hidden" name="method" value={method} /> : null}
      {method === "transfer" ? (
        <>
          <label htmlFor={`${formId}-reference`}>Nomor referensi transfer</label>
          <input id={`${formId}-reference`} name="reference" maxLength={120} required />
          <label htmlFor={`${formId}-proof`}>Bukti transfer (JPEG, PNG, atau PDF; maksimal 5 MB)</label>
          <input
            id={`${formId}-proof`}
            name="proof"
            type="file"
            accept="image/jpeg,image/png,application/pdf"
            required
          />
        </>
      ) : (
        <p className="session-copy">Pembayaran tunai langsung dicatat lunas sebesar Rp{amount.toLocaleString("id-ID")}.</p>
      )}
      {state.ok === false ? <p className="form-error" role="alert">{state.error.message}</p> : null}
      {state.ok && state.data.changed ? (
        <p className="form-success" role="status">
          {method === "cash" ? "Pembayaran tunai tercatat lunas." : "Bukti transfer terkirim dan menunggu verifikasi."}
        </p>
      ) : null}
      {state.ok && !state.data.changed && state.data.paymentId ? (
        <p className="session-copy" role="status">Pengiriman ini sudah pernah diproses.</p>
      ) : null}
      <button className="primary-action" type="submit" disabled={pending}>
        {pending ? "Mengirim..." : method === "cash" ? "Catat pembayaran tunai" : "Kirim bukti transfer"}
      </button>
    </form>
  );
}

function PaymentDecisionForm({
  paymentId,
  action,
  idPrefix,
  reasonLabel,
  buttonLabel,
}: {
  paymentId: string;
  action: typeof rejectPaymentAction | typeof cancelPaymentAction;
  idPrefix: string;
  reasonLabel: string;
  buttonLabel: string;
}) {
  const [state, formAction, pending] = useActionState(
    async (_previous: PaymentActionResult, formData: FormData) => action(formData),
    initialState,
  );
  return (
    <form action={formAction} className="access-control-form">
      <input type="hidden" name="paymentId" value={paymentId} />
      <label htmlFor={`${idPrefix}-${paymentId}`}>{reasonLabel}</label>
      <input id={`${idPrefix}-${paymentId}`} name="reason" minLength={10} maxLength={500} required />
      {state.ok === false ? <p className="form-error" role="alert">{state.error.message}</p> : null}
      {state.ok && state.data.changed ? <p className="form-success" role="status">Perubahan pembayaran tersimpan.</p> : null}
      <button className="danger-action" type="submit" disabled={pending}>{pending ? "Menyimpan..." : buttonLabel}</button>
    </form>
  );
}

export function PaymentReviewControls({
  paymentId,
  statusCode,
  method,
  canVerify,
}: {
  paymentId: string;
  statusCode: string;
  method: string;
  canVerify: boolean;
}) {
  const [state, formAction, pending] = useActionState(
    async (_previous: PaymentActionResult, formData: FormData) => verifyPaymentAction(formData),
    initialState,
  );
  const active = statusCode === "pending" || statusCode === "verified";
  return (
    <div className="access-control-form">
      {canVerify && method === "transfer" && statusCode === "pending" ? (
        <form action={formAction}>
          <input type="hidden" name="paymentId" value={paymentId} />
          {state.ok === false ? <p className="form-error" role="alert">{state.error.message}</p> : null}
          {state.ok && state.data.changed ? <p className="form-success" role="status">Transfer terverifikasi.</p> : null}
          <button className="primary-action" type="submit" disabled={pending}>
            {pending ? "Memverifikasi..." : "Verifikasi transfer"}
          </button>
        </form>
      ) : null}
      {canVerify && method === "transfer" && statusCode === "pending" ? (
        <PaymentDecisionForm
          paymentId={paymentId}
          action={rejectPaymentAction}
          idPrefix="payment-rejection-reason"
          reasonLabel="Alasan penolakan"
          buttonLabel="Tolak transfer"
        />
      ) : null}
      {canVerify && active ? (
        <PaymentDecisionForm
          paymentId={paymentId}
          action={cancelPaymentAction}
          idPrefix="payment-cancellation-reason"
          reasonLabel="Alasan pembatalan pembayaran"
          buttonLabel="Batalkan pembayaran"
        />
      ) : null}
    </div>
  );
}
