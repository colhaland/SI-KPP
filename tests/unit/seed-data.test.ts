import { describe, expect, it } from "vitest";
import { initialPermissions, initialRoles } from "../../server/db/seed-data";
import { signInSchema } from "../../modules/auth/schema";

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
});
