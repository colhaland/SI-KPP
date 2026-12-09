import { z } from "zod";

export const createServiceTypeSchema = z.object({
  name: z.string().trim().min(2, "Nama layanan minimal 2 karakter.").max(80),
});

export const createServiceTariffSchema = z.object({
  serviceTypeId: z.string().uuid("Jenis layanan tidak valid."),
  amount: z
    .string()
    .trim()
    .regex(/^\d+$/, "Tarif harus berupa angka rupiah.")
    .refine((value) => BigInt(value) > BigInt(0), "Tarif harus lebih dari 0."),
  effectiveFrom: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "Waktu efektif tidak valid.")
    .refine((value) => {
      const date = new Date(`${value}:00Z`);
      return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 16) === value;
    }, "Waktu efektif tidak valid."),
});

export const createBillSchema = z.object({
  idempotencyKey: z.string().trim().min(16).max(64),
  customerCode: z.string().trim().min(3).max(32),
  serviceTypeId: z.string().uuid("Jenis layanan tidak valid."),
  period: z
    .string()
    .regex(/^\d{4}-\d{2}$/, "Periode harus berformat YYYY-MM.")
    .refine((value) => {
      const date = new Date(`${value}-01T00:00:00Z`);
      return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 7) === value;
    }, "Periode harus berupa bulan kalender yang valid."),
  dueDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Tanggal jatuh tempo tidak valid.")
    .refine((value) => {
      const date = new Date(`${value}T00:00:00Z`);
      return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
    }, "Tanggal jatuh tempo tidak valid."),
});

export const cancelBillSchema = z.object({
  billId: z.string().uuid("Tagihan tidak valid."),
  reason: z.string().trim().min(10, "Alasan pembatalan minimal 10 karakter.").max(500),
});
