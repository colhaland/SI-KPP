import { z } from "zod";

export const createPickupSchema = z.object({
  idempotencyKey: z.string().trim().min(16).max(64),
  customerCode: z
    .string()
    .trim()
    .min(3, "Kode pelanggan wajib diisi.")
    .max(32, "Kode pelanggan maksimal 32 karakter."),
  statusId: z.string().uuid("Status pengangkutan tidak valid."),
  note: z.string().trim().max(500, "Catatan maksimal 500 karakter.").default(""),
});

export type CreatePickupInput = z.infer<typeof createPickupSchema>;
