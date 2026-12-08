import { z } from "zod";

const dateFilterSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Tanggal filter tidak valid.")
  .refine((value) => {
    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }, "Tanggal filter tidak valid.");

export const auditFilterSchema = z
  .object({
    query: z.string().trim().max(120, "Pencarian maksimal 120 karakter.").default(""),
    from: dateFilterSchema.optional(),
    to: dateFilterSchema.optional(),
    page: z.coerce.number().int().min(1).max(100000).default(1),
  })
  .refine((filters) => !filters.from || !filters.to || filters.from <= filters.to, {
    message: "Tanggal awal tidak boleh melewati tanggal akhir.",
    path: ["to"],
  });

export type AuditFilters = z.infer<typeof auditFilterSchema>;

export const auditExportStatusSchema = z.enum(["queued", "processing", "completed", "failed"]);
export type AuditExportStatus = z.infer<typeof auditExportStatusSchema>;

export const auditExportJobSchema = z.object({
  exportId: z.string().uuid(),
  filters: auditFilterSchema,
});

export type AuditExportJob = z.infer<typeof auditExportJobSchema>;
