"use client";

import { useActionState } from "react";
import {
  approveRegistrationAction,
  rejectRegistrationAction,
  type ReviewRegistrationResult,
} from "./actions";

const initialState: ReviewRegistrationResult = { ok: true, data: { changed: false } };

export function RegistrationReviewForm({
  registrationId,
}: {
  registrationId: string;
}) {
  const [approveState, approve, approving] = useActionState(
    async (_state: ReviewRegistrationResult, formData: FormData) =>
      approveRegistrationAction(formData),
    initialState,
  );
  const [rejectState, reject, rejecting] = useActionState(
    async (_state: ReviewRegistrationResult, formData: FormData) =>
      rejectRegistrationAction(formData),
    initialState,
  );

  return (
    <div className="registration-review">
      <form action={approve} className="registration-review-action">
        <input type="hidden" name="registrationId" value={registrationId} />
        <input type="hidden" name="reason" value="" />
        <button className="primary-action" type="submit" disabled={approving || rejecting}>
          {approving ? "Menyetujui..." : "Setujui"}
        </button>
      </form>
      <form action={reject} className="registration-review-action">
        <input type="hidden" name="registrationId" value={registrationId} />
        <label htmlFor={`reject-reason-${registrationId}`}>Alasan penolakan</label>
        <input
          id={`reject-reason-${registrationId}`}
          name="reason"
          maxLength={500}
          required
          disabled={rejecting || approving}
        />
        <button className="danger-action" type="submit" disabled={rejecting || approving}>
          {rejecting ? "Menolak..." : "Tolak"}
        </button>
      </form>
      {!approveState.ok ? (
        <p className="form-error" role="alert">{approveState.error.message}</p>
      ) : approveState.data?.changed ? (
        <p className="form-success" role="status">Permohonan disetujui dan akun warga dibuat.</p>
      ) : null}
      {!rejectState.ok ? (
        <p className="form-error" role="alert">{rejectState.error.message}</p>
      ) : rejectState.data?.changed ? (
        <p className="form-success" role="status">Permohonan ditolak.</p>
      ) : null}
    </div>
  );
}
