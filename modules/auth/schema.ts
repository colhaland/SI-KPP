import { z } from "zod";

export const signInSchema = z.object({
  identity: z
    .string()
    .trim()
    .min(6, "Identitas wajib diisi.")
    .max(120, "Identitas terlalu panjang."),
  credential: z
    .string()
    .min(6, "PIN atau password wajib diisi.")
    .max(128, "Kredensial terlalu panjang."),
});

export type SignInInput = z.infer<typeof signInSchema>;
