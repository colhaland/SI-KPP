import { z } from "zod";

export const userSearchSchema = z.object({
  query: z.string().trim().max(120, "Pencarian maksimal 120 karakter.").default(""),
  page: z.coerce.number().int().min(1, "Halaman tidak valid.").default(1),
});

export const updateUserStatusSchema = z.object({
  userId: z.string().uuid("Akun tidak valid."),
  active: z.enum(["true", "false"]).transform((value) => value === "true"),
  reason: z.string().trim().max(500, "Alasan maksimal 500 karakter.").default(""),
});

export const updateUserRolesSchema = z
  .object({
    userId: z.string().uuid("Akun tidak valid."),
    roleIds: z.array(z.string().uuid("Role tidak valid.")),
    reason: z.string().trim().max(500, "Alasan maksimal 500 karakter.").default(""),
  })
  .refine((value) => new Set(value.roleIds).size === value.roleIds.length, {
    message: "Role yang sama tidak boleh dipilih lebih dari sekali.",
    path: ["roleIds"],
  });

export type UpdateUserRolesInput = z.infer<typeof updateUserRolesSchema>;
