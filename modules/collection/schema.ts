import { z } from "zod";

export const collectionItemInputSchema = z.object({
  wasteTypeId: z.string().uuid("Jenis limbah tidak valid."),
  quantity: z
    .string()
    .trim()
    .regex(/^\d+(?:[.,]\d{1,3})?$/, "Kuantitas hanya boleh angka desimal.")
    .refine((value) => Number(value.replace(",", ".")) > 0, "Kuantitas harus lebih dari 0."),
});

export const createCollectionSchema = z.object({
  idempotencyKey: z.string().trim().min(16).max(64),
  customerCode: z.string().trim().min(3).max(32),
  items: z.array(collectionItemInputSchema).min(1, "Minimal satu jenis limbah harus dicatat."),
});

export const createWasteTypeSchema = z.object({
  name: z.string().trim().min(2).max(80),
  unit: z.enum(["kg", "buah"]),
});

export const createWasteTariffSchema = z.object({
  wasteTypeId: z.string().uuid("Jenis limbah tidak valid."),
  pricePerUnit: z
    .string()
    .trim()
    .regex(/^\d+$/, "Harga satuan harus berupa angka rupiah.")
    .refine((value) => BigInt(value) > BigInt(0), "Harga satuan harus lebih dari 0."),
  effectiveFrom: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "Waktu efektif tidak valid."),
});

export type CreateCollectionInput = z.infer<typeof createCollectionSchema>;
