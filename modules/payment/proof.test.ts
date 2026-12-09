import { describe, expect, it } from "vitest";
import {
  maximumPaymentProofSize,
  getPaymentProofExtension,
  validatePaymentProof,
} from "./proof";

describe("getPaymentProofExtension", () => {
  it("accepts supported proof signatures that match their media type", () => {
    expect(getPaymentProofExtension("image/jpeg", Uint8Array.from([0xff, 0xd8, 0xff, 0x00]))).toBe("jpg");
    expect(getPaymentProofExtension("image/png", Uint8Array.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
    ]))).toBe("png");
    expect(getPaymentProofExtension("application/pdf", Uint8Array.from([0x25, 0x50, 0x44, 0x46, 0x2d]))).toBe("pdf");
  });

  it("rejects mismatched and unsupported signatures", () => {
    expect(getPaymentProofExtension("image/png", Uint8Array.from([0x25, 0x50, 0x44, 0x46, 0x2d]))).toBeNull();
    expect(getPaymentProofExtension("text/html", Uint8Array.from([0x3c, 0x68, 0x74, 0x6d, 0x6c]))).toBeNull();
  });

  it("accepts files up to 5 MiB and rejects larger uploads", () => {
    const pdfHeader = Uint8Array.from([0x25, 0x50, 0x44, 0x46, 0x2d]);
    expect(validatePaymentProof(maximumPaymentProofSize, "application/pdf", pdfHeader))
      .toEqual({ ok: true, extension: "pdf" });
    expect(validatePaymentProof(maximumPaymentProofSize + 1, "application/pdf", pdfHeader))
      .toEqual({ ok: false, code: "PROOF_TOO_LARGE" });
  });
});
