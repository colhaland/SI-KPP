import { describe, expect, it } from "vitest";
import { initialPermissions, initialRoles } from "../../server/db/seed-data";
import { signInSchema } from "../../modules/auth/schema";
import { createRegistrationSchema } from "../../modules/registration/schema";
import { hashQrToken } from "../../lib/customer-qr";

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
});
