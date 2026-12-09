import { describe, expect, it } from "vitest";
import { initialPermissions, initialRoles } from "../../server/db/seed-data";
import { signInSchema } from "../../modules/auth/schema";
import { createRegistrationSchema } from "../../modules/registration/schema";
import { hashQrToken } from "../../lib/customer-qr";
import { createPickupSchema } from "../../modules/pickup/schema";
import { createCollectionSchema, createWasteTariffSchema } from "../../modules/collection/schema";
import { createBillSchema, createServiceTariffSchema } from "../../modules/bill/schema";

describe("seed RBAC", () => {
  it("menyediakan role awal yang dirujuk spesifikasi", () => {
    expect(initialRoles).toContain("Super Admin");
    expect(initialRoles).toContain("Warga/Pelanggan");
  });

  it("menyediakan permission konfigurasi, keuangan, dan anggota", () => {
    expect(initialPermissions).toContain("configuration.update");
    expect(initialPermissions).toContain("finance.verify");
    expect(initialPermissions).toContain("member.approve");
  });

  it("memvalidasi identitas dan kredensial masuk", () => {
    expect(signInSchema.safeParse({ identity: "ADMIN001", credential: "password123" }).success).toBe(true);
    expect(signInSchema.safeParse({ identity: "", credential: "123" }).success).toBe(false);
  });

  it("memvalidasi formulir pendaftaran warga", () => {
    expect(createRegistrationSchema.safeParse({
      idempotencyKey: "6e4e6a8d-7f09-4bb7-9d36-22ab4e47c123",
      displayName: "Warga Uji",
      phoneNumber: "081234567890",
      address: "Jl. Warga Uji Nomor 12",
      pin: "123456",
      confirmation: "123456",
    }).success).toBe(true);
    expect(createRegistrationSchema.safeParse({
      idempotencyKey: "123",
      displayName: "A",
      phoneNumber: "081234",
      address: "Singkat",
      pin: "12ab56",
      confirmation: "12ab56",
    }).success).toBe(false);
  });

  it("menghash token QR tanpa menyimpan token mentah", () => {
    const token = "SIKPP-uji-token-pelanggan";
    expect(hashQrToken(token)).toMatch(/^[a-f0-9]{64}$/);
    expect(hashQrToken(token)).not.toContain(token);
  });

  it("memvalidasi pencatatan pengangkutan", () => {
    expect(createPickupSchema.safeParse({
      idempotencyKey: "pickup-6e4e6a8d-7f09-4bb7",
      customerCode: "P-123456789ABC",
      statusId: "43a1dc71-8a3c-4bd0-9c4c-9a9eb0bd9521",
      note: "Pengangkutan selesai",
    }).success).toBe(true);
    expect(createPickupSchema.safeParse({
      idempotencyKey: "123",
      customerCode: "",
      statusId: "bukan-uuid",
    }).success).toBe(false);
  });

  it("memvalidasi pengumpulan limbah dan tarif snapshot", () => {
    expect(createCollectionSchema.safeParse({
      idempotencyKey: "collection-6e4e6a8d-7f09",
      customerCode: "P-123456789ABC",
      items: [{
        wasteTypeId: "43a1dc71-8a3c-4bd0-9c4c-9a9eb0bd9521",
        quantity: "2.500",
      }],
    }).success).toBe(true);
    expect(createWasteTariffSchema.safeParse({
      wasteTypeId: "43a1dc71-8a3c-4bd0-9c4c-9a9eb0bd9521",
      pricePerUnit: "2500",
      effectiveFrom: "2026-12-09T08:00",
    }).success).toBe(true);
  });

  it("memvalidasi tagihan dan tarif layanan", () => {
    expect(createBillSchema.safeParse({
      idempotencyKey: "bill-6e4e6a8d-7f09",
      customerCode: "P-123456789ABC",
      serviceTypeId: "43a1dc71-8a3c-4bd0-9c4c-9a9eb0bd9521",
      period: "2026-12",
      dueDate: "2026-12-10",
    }).success).toBe(true);
    expect(createServiceTariffSchema.safeParse({
      serviceTypeId: "43a1dc71-8a3c-4bd0-9c4c-9a9eb0bd9521",
      amount: "50000",
      effectiveFrom: "2026-12-09T08:00",
    }).success).toBe(true);
  });
});
