import { z } from "zod";

export const createRegistrationSchema = z.object({
  idempotencyKey: z.string().trim().min(16).max(64),
  displayName: z
    .string()
    .trim()
    .min(3, "Nama lengkap minimal 3 karakter.")
    .max(120, "Nama lengkap maksimal 120 karakter."),
  phoneNumber: z
    .string()
    .trim()
    .regex(/^(0|\+62)\d{8,14}$/, "Nomor telepon harus diawali 0 atau +62."),
  address: z
    .string()
    .trim()
    .min(10, "Alamat minimal 10 karakter.")
    .max(500, "Alamat maksimal 500 karakter."),
  pin: z
    .string()
    .regex(/^\d{6}$/, "PIN harus terdiri dari 6 angka."),
  confirmation: z.string().regex(/^\d{6}$/, "Ulangi PIN 6 angka."),
}).refine((value) => value.pin === value.confirmation, {
  message: "Konfirmasi PIN tidak cocok.",
  path: ["confirmation"],
});

export const registrationReviewSchema = z.object({
  registrationId: z.string().uuid("Permohonan tidak valid."),
  reason: z.string().trim().max(500, "Alasan maksimal 500 karakter.").default(""),
});

export type CreateRegistrationInput = z.infer<typeof createRegistrationSchema>;
