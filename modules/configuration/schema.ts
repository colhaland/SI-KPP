import { z } from "zod";

export const settingVersionSchema = z.object({
  key: z.string().trim().min(1, "Kunci konfigurasi wajib diisi.").max(120),
  value: z.string().min(1, "Nilai JSON wajib diisi.").max(10000).superRefine((value, context) => {
    try {
      JSON.parse(value);
    } catch {
      context.addIssue({
        code: "custom",
        message: "Nilai harus berupa JSON yang valid.",
      });
    }
  }),
  effectiveFrom: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "Waktu efektif wajib diisi."),
  reason: z.string().trim().max(500, "Alasan maksimal 500 karakter."),
});

export type SettingVersionInput = z.infer<typeof settingVersionSchema>;
