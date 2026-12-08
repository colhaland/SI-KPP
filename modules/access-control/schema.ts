import { z } from "zod";

export const createRoleSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Nama role wajib diisi.")
    .max(80, "Nama role maksimal 80 karakter."),
});

export const createPermissionSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Permission wajib diisi.")
    .max(120, "Permission maksimal 120 karakter.")
    .regex(
      /^[a-z][a-z0-9_-]*\.[a-z][a-z0-9_-]*$/,
      "Gunakan format domain.action dengan huruf kecil, angka, titik, garis bawah, atau tanda hubung.",
    ),
});

export const updateRolePermissionsSchema = z
  .object({
    roleId: z.string().uuid("Role tidak valid."),
    permissionIds: z.array(z.string().uuid("Permission tidak valid.")),
    reason: z.string().trim().max(500, "Alasan maksimal 500 karakter.").default(""),
  })
  .refine((value) => new Set(value.permissionIds).size === value.permissionIds.length, {
    message: "Permission yang sama tidak boleh dipilih lebih dari sekali.",
    path: ["permissionIds"],
  });

export type CreateRoleInput = z.infer<typeof createRoleSchema>;
export type CreatePermissionInput = z.infer<typeof createPermissionSchema>;
export type UpdateRolePermissionsInput = z.infer<typeof updateRolePermissionsSchema>;
