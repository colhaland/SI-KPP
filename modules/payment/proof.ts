export type PaymentProofMimeType = "image/jpeg" | "image/png" | "application/pdf";
export const maximumPaymentProofSize = 5 * 1024 * 1024;

export type PaymentProofValidation =
  | { ok: true; extension: "jpg" | "png" | "pdf" }
  | { ok: false; code: "PROOF_TOO_LARGE" | "PROOF_TYPE_INVALID" };

export function getPaymentProofExtension(
  mimeType: string,
  bytes: Uint8Array,
): "jpg" | "png" | "pdf" | null {
  if (mimeType === "image/jpeg" && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "jpg";
  }
  if (
    mimeType === "image/png" &&
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "png";
  }
  if (
    mimeType === "application/pdf" &&
    bytes.length >= 5 &&
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46 &&
    bytes[4] === 0x2d
  ) {
    return "pdf";
  }
  return null;
}

export function validatePaymentProof(
  size: number,
  mimeType: string,
  bytes: Uint8Array,
): PaymentProofValidation {
  if (size > maximumPaymentProofSize) {
    return { ok: false, code: "PROOF_TOO_LARGE" };
  }
  const extension = getPaymentProofExtension(mimeType, bytes);
  return extension
    ? { ok: true, extension }
    : { ok: false, code: "PROOF_TYPE_INVALID" };
}
