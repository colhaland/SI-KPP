import { z } from "zod";

const credentialFields = {
  credential: z.string().min(6, "Kredensial minimal 6 karakter.").max(128, "Kredensial maksimal 128 karakter."),
  confirmation: z.string().min(1, "Ulangi kredensial baru."),
};

export const resetPasswordSchema = z
  .object(credentialFields)
  .refine((value) => value.credential === value.confirmation, {
    message: "Konfirmasi password tidak cocok.",
    path: ["confirmation"],
  });

export const resetPinSchema = z
  .object({
    credential: z.string().regex(/^\d{6}$/, "PIN harus terdiri dari 6 angka."),
    confirmation: z.string().regex(/^\d{6}$/, "Ulangi PIN 6 angka."),
  })
  .refine((value) => value.credential === value.confirmation, {
    message: "Konfirmasi PIN tidak cocok.",
    path: ["confirmation"],
  });

export const startCredentialResetSchema = z.object({
  userId: z.string().uuid("Akun tidak valid."),
  identityVerified: z.literal("true", {
    error: "Verifikasi identitas secara langsung wajib dikonfirmasi.",
  }),
  reason: z.string().trim().max(500, "Alasan maksimal 500 karakter.").default(""),
});
