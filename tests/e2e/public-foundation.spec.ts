import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { readFile } from "node:fs/promises";

test("halaman publik dan health check dapat diakses", async ({ page, request }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Pengelolaan KPP yang terintegrasi" })).toBeVisible();

  const health = await request.get("/api/health");
  expect(health.ok()).toBeTruthy();
  await expect(health.json()).resolves.toMatchObject({ status: "ok" });
});

test("halaman login universal dapat diakses", async ({ page }) => {
  await page.goto("/sign-in");
  await expect(page.getByRole("heading", { name: "Masuk" })).toBeVisible();
  await expect(page.getByLabel("Identitas akun")).toBeVisible();
  await expect(page.getByLabel("PIN atau password")).toBeVisible();
});

test("warga dapat mendaftar dan status permohonan dapat diperiksa", async ({ page }) => {
  test.setTimeout(90_000);
  const phone = `081${Date.now().toString().slice(-9)}`;
  await page.goto("/register");
  await expect(page.getByRole("heading", { name: "Daftar sebagai warga" })).toBeVisible();
  await page.getByLabel("Nama lengkap").fill("Warga Uji Registrasi");
  await page.getByLabel("Nomor telepon").first().fill(phone);
  await page.getByLabel("Alamat rumah").fill("Jl. Pengujian Nomor 24");
  await page.getByLabel("PIN 6 digit").fill("123456");
  await page.getByLabel("Ulangi PIN").fill("123456");
  await page.getByRole("button", { name: "Kirim permohonan" }).click();
  await expect(page.getByText("Permohonan terkirim. Catat nomor telepon untuk memeriksa status.")).toBeVisible();
  await page.reload();
  await page.getByLabel("Nomor telepon").last().fill(phone);
  await page.getByRole("button", { name: "Periksa" }).click();
  await expect(page.getByText("Menunggu pemeriksaan", { exact: true })).toBeVisible();

  const env = readFileSync(".env", "utf8");
  const accountId = env.match(/^SUPER_ADMIN_ACCOUNT_ID=(.+)$/m)?.[1];
  const password = env.match(/^SUPER_ADMIN_PASSWORD=(.+)$/m)?.[1];
  expect(accountId).toBeTruthy();
  expect(password).toBeTruthy();

  await page.goto("/sign-in");
  await page.getByLabel("Identitas akun").fill(accountId!);
  await page.getByLabel("PIN atau password").fill(password!);
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.getByRole("link", { name: "Permohonan pendaftaran", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Permohonan pendaftaran", exact: true })).toBeVisible();
  const registrationCard = page.locator(".role-card").filter({
    has: page.getByText(phone, { exact: true }),
  });
  await registrationCard.getByRole("button", { name: "Setujui", exact: true }).click();
  await expect(page.getByText(
    "Tidak ada permohonan menunggu pemeriksaan. Permohonan baru akan muncul di halaman ini.",
    { exact: true },
  )).toBeVisible();

  await page.goto(`/register?phone=${encodeURIComponent(phone)}`);
  await expect(page.getByText("Disetujui", { exact: true })).toBeVisible();

  await page.goto("/sign-in");
  await page.getByLabel("Identitas akun").fill(phone);
  await page.getByLabel("PIN atau password").fill("123456");
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page).toHaveURL(/\/portal$/);
  await page.getByRole("button", { name: "Terbitkan QR", exact: true }).click();
  await expect(page.getByRole("img", { name: /QR Code pelanggan P-/ })).toBeVisible();
});

test("Super Admin dapat masuk dengan kredensial awal", async ({ page }) => {
  test.setTimeout(90_000);
  const env = readFileSync(".env", "utf8");
  const accountId = env.match(/^SUPER_ADMIN_ACCOUNT_ID=(.+)$/m)?.[1];
  const password = env.match(/^SUPER_ADMIN_PASSWORD=(.+)$/m)?.[1];
  expect(accountId).toBeTruthy();
  expect(password).toBeTruthy();

  await page.goto("/sign-in");
  await page.getByLabel("Identitas akun").fill(accountId!);
  await page.getByLabel("PIN atau password").fill(password!);
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByText("Sesi aktif dengan")).toBeVisible();

  await page.goto("/field");
  await expect(page.getByLabel("Kode hasil pemindaian QR manual")).toBeVisible();
  await page.getByLabel("Kode hasil pemindaian QR manual").fill("SIKPP-tidak-valid");
  await page.getByRole("button", { name: "Catat pemindaian manual" }).click();
  await expect(page.getByText("QR pelanggan tidak valid atau telah dinonaktifkan.", { exact: true })).toBeVisible();
  await page.locator("#customerCode").fill("P-TIDAK-ADA");
  await page.getByLabel("Status pengangkutan").selectOption({ index: 1 });
  await page.getByRole("button", { name: "Catat pengangkutan" }).click();
  await expect(page.getByText("Kode pelanggan tidak ditemukan.", { exact: true })).toBeVisible();

  await page.goto("/dashboard");
  await page.getByRole("link", { name: "Jenis limbah dan tarif", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Jenis limbah dan tarif", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Plastik", exact: true })).toBeVisible();
  await page.goto("/dashboard");
  await page.getByRole("link", { name: "Tagihan pelanggan", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Tagihan pelanggan", exact: true })).toBeVisible();
  await page.goto("/dashboard");
  await page.getByRole("link", { name: "Pengguna", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Pengguna", exact: true })).toBeVisible();
  await page.getByLabel("Cari pengguna").fill(accountId!);
  await page.getByRole("button", { name: "Cari" }).click();
  await expect(page).toHaveURL(/\/dashboard\/users\?query=/);
  const superAdminUser = page.locator(".role-card").filter({
    has: page.getByText(accountId!, { exact: true }),
  });
  await superAdminUser.getByRole("button", { name: "Nonaktifkan akun" }).click();
  await expect(
    superAdminUser.getByText("Anda tidak dapat menonaktifkan akun sendiri.", { exact: true }),
  ).toBeVisible();
  await expect(superAdminUser.getByText("Aktif", { exact: true })).toBeVisible();
  await superAdminUser
    .getByLabel("Saya telah memverifikasi identitas pengguna secara langsung.")
    .check();
  await superAdminUser.getByRole("button", { name: "Mulai reset PIN/password" }).click();
  await expect(
    superAdminUser.getByText(
      "Reset kredensial harus dimulai oleh admin lain yang berwenang.",
      { exact: true },
    ),
  ).toBeVisible();
  await superAdminUser.getByLabel("Super Admin").uncheck();
  await superAdminUser.getByRole("button", { name: "Simpan role" }).click();
  await expect(
    superAdminUser.getByText(
      "Perubahan harus mempertahankan setidaknya satu pengguna aktif dengan permission role.manage.",
      { exact: true },
    ),
  ).toBeVisible();
  await page.reload();
  const reloadedSuperAdminUser = page.locator(".role-card").filter({
    has: page.getByText(accountId!, { exact: true }),
  });
  await expect(reloadedSuperAdminUser.getByLabel("Super Admin")).toBeChecked();
  await reloadedSuperAdminUser.getByLabel("Auditor/Pengawas").check();
  await reloadedSuperAdminUser.getByRole("button", { name: "Simpan role" }).click();
  await expect(
    reloadedSuperAdminUser.getByText("Penugasan role berhasil disimpan.", { exact: true }),
  ).toBeVisible();
  await page.reload();
  const updatedSuperAdminUser = page.locator(".role-card").filter({
    has: page.getByText(accountId!, { exact: true }),
  });
  await expect(updatedSuperAdminUser.getByLabel("Auditor/Pengawas")).toBeChecked();
  await updatedSuperAdminUser.getByLabel("Auditor/Pengawas").uncheck();
  await updatedSuperAdminUser.getByRole("button", { name: "Simpan role" }).click();
  await expect(
    updatedSuperAdminUser.getByText("Penugasan role berhasil disimpan.", { exact: true }),
  ).toBeVisible();
  await page.reload();
  const restoredSuperAdminUser = page.locator(".role-card").filter({
    has: page.getByText(accountId!, { exact: true }),
  });
  await expect(restoredSuperAdminUser.getByLabel("Super Admin")).toBeChecked();
  await expect(restoredSuperAdminUser.getByLabel("Auditor/Pengawas")).not.toBeChecked();

  await page.goto("/dashboard");
  await page.getByRole("link", { name: "Pengaturan sistem" }).click();
  await expect(page.getByRole("heading", { name: "Konfigurasi", exact: true })).toBeVisible();
  await page.getByLabel("Kunci konfigurasi").fill("service.rate");
  await page.getByLabel("Nilai (format JSON)").fill("bukan json");
  await page.getByRole("button", { name: "Simpan versi" }).click();
  await expect(page.getByText("Nilai harus berupa JSON yang valid.", { exact: true })).toBeVisible();

  await page.goto("/dashboard");
  await page.getByRole("link", { name: "Role dan permission" }).click();
  await expect(page.getByRole("heading", { name: "Role dan permission" })).toBeVisible();
  const superAdminRole = page.locator(".role-card").filter({
    has: page.getByRole("heading", { name: "Super Admin" }),
  });
  await superAdminRole.getByLabel("role.manage").uncheck();
  await superAdminRole.getByRole("button", { name: "Simpan hak akses" }).click();
  await expect(
    superAdminRole.getByText(
      "Perubahan harus mempertahankan setidaknya satu pengguna aktif dengan permission role.manage.",
      { exact: true },
    ),
  ).toBeVisible();
  await page.reload();
  const reloadedSuperAdminRole = page.locator(".role-card").filter({
    has: page.getByRole("heading", { name: "Super Admin" }),
  });
  await expect(reloadedSuperAdminRole.getByLabel("role.manage")).toBeChecked();
  await reloadedSuperAdminRole.getByRole("button", { name: "Simpan hak akses" }).click();
  await expect(
    reloadedSuperAdminRole.getByText("Hak akses role berhasil disimpan.", { exact: true }),
  ).toBeVisible();
  await page.getByLabel("Permission baru").fill("nama tidak valid");
  await page.getByRole("button", { name: "Tambah permission" }).click();
  await expect(
    page.getByText(
      "Gunakan format domain.action dengan huruf kecil, angka, titik, garis bawah, atau tanda hubung.",
      { exact: true },
    ),
  ).toBeVisible();

  await page.goto("/dashboard");
  await page.getByRole("link", { name: "Audit aktivitas" }).click();
  await expect(page.getByRole("heading", { name: "Audit aktivitas" })).toBeVisible();
  await page.getByRole("button", { name: "Buat ekspor CSV" }).click();
  await expect(page.getByText("Siap diunduh").first()).toBeVisible({ timeout: 60_000 });
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("link", { name: "Unduh CSV" }).first().click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("audit-logs.csv");
  const savedPath = await download.path();
  expect(savedPath).toBeTruthy();
  if (savedPath) {
    const csv = await readFile(savedPath, "utf8");
    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(csv).toContain('"Pengguna"');
  }

});

test("halaman konfigurasi dan ekspor audit menolak pengguna yang belum masuk", async ({ page, request }) => {
  await page.goto("/credential-reset");
  await expect(page.getByRole("heading", { name: "Sesi reset tidak tersedia" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Kembali ke halaman masuk" })).toBeVisible();

  await page.goto("/dashboard/configuration");
  await expect(page).toHaveURL(/\/sign-in\?next=/);
  await page.goto("/dashboard/access-control");
  await expect(page).toHaveURL(/\/sign-in\?next=/);
  await page.goto("/dashboard/users");
  await expect(page).toHaveURL(/\/sign-in\?next=/);

  const exportResponse = await request.get("/api/audit/exports");
  expect(exportResponse.status()).toBe(401);
  const createExportResponse = await request.post("/api/audit/exports", { data: {} });
  expect(createExportResponse.status()).toBe(401);
  const paymentProofResponse = await request.get(
    "/api/payments/134c3cff-e5fd-48ad-bbc5-8ac76c529f2b/proof",
  );
  expect(paymentProofResponse.status()).toBe(401);
});
