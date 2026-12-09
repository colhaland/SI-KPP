import { z } from "zod";

export const recordPaymentSchema = z.object({
  idempotencyKey: z.string().trim().min(16).max(64),
  billId: z.string().uuid("Tagihan tidak valid."),
  method: z.enum(["cash", "transfer"]),
  reference: z.string().trim().max(120).optional(),
}).superRefine((input, context) => {
  if (input.method === "transfer" && !input.reference) {
    context.addIssue({
      code: "custom",
      path: ["reference"],
      message: "Nomor referensi transfer wajib diisi.",
    });
  }
});

export const paymentDecisionSchema = z.object({
  paymentId: z.string().uuid("Pembayaran tidak valid."),
});

export const rejectPaymentSchema = paymentDecisionSchema.extend({
  reason: z.string().trim().min(10, "Alasan penolakan minimal 10 karakter.").max(500),
});

export const cancelPaymentSchema = paymentDecisionSchema.extend({
  reason: z.string().trim().min(10, "Alasan pembatalan minimal 10 karakter.").max(500),
});
