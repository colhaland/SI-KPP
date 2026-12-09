import { describe, expect, it } from "vitest";
import {
  cancelPaymentSchema,
  recordPaymentSchema,
  rejectPaymentSchema,
} from "./schema";

const validBillId = "134c3cff-e5fd-48ad-bbc5-8ac76c529f2b";

describe("recordPaymentSchema", () => {
  it("accepts cash and transfer payments with a reference", () => {
    expect(recordPaymentSchema.safeParse({
      idempotencyKey: "payment-request-key-123",
      billId: validBillId,
      method: "cash",
    }).success).toBe(true);

    expect(recordPaymentSchema.safeParse({
      idempotencyKey: "payment-request-key-123",
      billId: validBillId,
      method: "transfer",
      reference: "TRX-12345",
    }).success).toBe(true);
  });

  it("requires a transfer reference and rejects unknown methods", () => {
    expect(recordPaymentSchema.safeParse({
      idempotencyKey: "payment-request-key-123",
      billId: validBillId,
      method: "transfer",
    }).success).toBe(false);
    expect(recordPaymentSchema.safeParse({
      idempotencyKey: "payment-request-key-123",
      billId: validBillId,
      method: "card",
    }).success).toBe(false);
  });
});

describe("payment decision schemas", () => {
  it("requires a meaningful reason for rejection and cancellation", () => {
    expect(rejectPaymentSchema.safeParse({
      paymentId: validBillId,
      reason: "Bukti transfer tidak sesuai.",
    }).success).toBe(true);
    expect(rejectPaymentSchema.safeParse({
      paymentId: validBillId,
      reason: "Tidak.",
    }).success).toBe(false);
    expect(cancelPaymentSchema.safeParse({
      paymentId: validBillId,
      reason: "Pembayaran dicatat ganda.",
    }).success).toBe(true);
  });
});
