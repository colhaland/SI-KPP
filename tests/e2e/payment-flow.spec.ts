import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";

async function registerResident(page: Page, name: string, phone: string, pin: string) {
  await page.goto("/register");
  await page.getByLabel("Nama lengkap").fill(name);
  await page.getByLabel("Nomor telepon").first().fill(phone);
  await page.getByLabel("Alamat rumah").fill("Jl. Pengujian Pembayaran Nomor 12");
  await page.getByLabel("PIN 6 digit").fill(pin);
  await page.getByLabel("Ulangi PIN").fill(pin);
  await page.getByRole("button", { name: "Kirim permohonan" }).click();
  await expect(page.getByText("Permohonan terkirim. Catat nomor telepon untuk memeriksa status.")).toBeVisible();
}

async function approveResident(page: Page, phone: string) {
  await page.goto("/dashboard/registrations");
  const registrationCard = page.locator(".role-card").filter({
    has: page.getByText(phone, { exact: true }),
  });
  await registrationCard.getByRole("button", { name: "Setujui", exact: true }).click();
  await expect(page.locator(".role-card").filter({
    has: page.getByText(phone, { exact: true }),
  })).toHaveCount(0);
}

async function signInResident(page: Page, phone: string, pin: string) {
  await page.goto("/sign-in");
  await page.getByLabel("Identitas akun").fill(phone);
  await page.getByLabel("PIN atau password").fill(pin);
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page).toHaveURL(/\/portal$/);
}

test("pembayaran tagihan tunai dan transfer berjalan dengan verifikasi dan kepemilikan", async ({ page }) => {
  test.setTimeout(240_000);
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

  const browser = page.context().browser();
  expect(browser).not.toBeNull();
  const residentContext = await browser!.newContext();
  const residentPage = await residentContext.newPage();
  const residentPhone = `081${Date.now().toString().slice(-9)}`;
  await registerResident(residentPage, `Warga Pembayaran ${Date.now()}`, residentPhone, "123456");
  await approveResident(page, residentPhone);
  await signInResident(residentPage, residentPhone, "123456");
  const customerCode = await residentPage.locator(".member-qr-card h2").textContent();
  expect(customerCode).toMatch(/^P-/);

  const currentDate = new Date();
  const currentPeriod = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, "0")}`;
  const nextDate = new Date(Date.UTC(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  const nextPeriod = `${nextDate.getUTCFullYear()}-${String(nextDate.getUTCMonth() + 1).padStart(2, "0")}`;
  const dueDateFor = (period: string) => {
    const [year, month] = period.split("-").map(Number);
    return new Date(Date.UTC(year, month, 0)).toISOString().slice(0, 10);
  };
  const serviceName = `Layanan E2E ${Date.now()}`;
  await page.goto("/dashboard/bills");
  await page.getByLabel("Nama jenis layanan").fill(serviceName);
  await page.getByRole("button", { name: "Tambah jenis layanan" }).click();
  await expect(page.getByText("Jenis layanan ditambahkan.", { exact: true })).toBeVisible();
  await page.locator("#service-type").selectOption({ label: serviceName });
  await page.locator("#service-amount").fill("25000");
  await page.locator("#service-effective").fill(`${currentPeriod}-01T00:00`);
  await page.getByRole("button", { name: "Simpan tarif" }).click();
  await expect(page.getByText("Tarif tersimpan sebagai versi baru.", { exact: true })).toBeVisible();

  await page.locator("#bill-customer-code").fill(customerCode!);
  await page.locator("#bill-service").selectOption({ label: serviceName });
  await page.locator("#bill-period").fill(currentPeriod);
  await page.locator("#bill-due-date").fill(dueDateFor(currentPeriod));
  await page.getByRole("button", { name: "Buat tagihan" }).click();
  await expect(page.getByText("Tagihan berhasil dibuat.", { exact: true })).toBeVisible();
  await page.reload();
  await page.locator("#bill-customer-code").fill(customerCode!);
  await page.locator("#bill-service").selectOption({ label: serviceName });
  await page.locator("#bill-period").fill(currentPeriod);
  await page.locator("#bill-due-date").fill(dueDateFor(currentPeriod));
  await page.getByRole("button", { name: "Buat tagihan" }).click();
  await expect(page.getByText(
    "Tagihan untuk pelanggan, layanan, dan periode tersebut sudah tersedia.",
    { exact: true },
  )).toBeVisible();

  await residentPage.reload();
  const firstBill = residentPage.locator('[aria-label="Tagihan"] li').filter({ hasText: serviceName });
  const rejectedReference = `TRX-TOLAK-${Date.now()}`;
  await firstBill.getByLabel("Nomor referensi transfer").fill(rejectedReference);
  await firstBill.locator('input[name="proof"]').setInputFiles({
    name: "bukti-transfer.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("%PDF-1.7\nBukti transfer uji"),
  });
  await firstBill.getByRole("button", { name: "Kirim bukti transfer" }).click();
  await expect(residentPage.locator('[aria-label="Riwayat pembayaran"] li')
    .filter({ hasText: rejectedReference })
    .getByText("Transfer · Menunggu verifikasi", { exact: false })).toBeVisible();
  const rejectedProofHref = await residentPage
    .getByRole("link", { name: "Lihat bukti transfer" })
    .getAttribute("href");
  expect(rejectedProofHref).toBeTruthy();
  const ownerProof = await residentPage.request.get(rejectedProofHref!);
  expect(ownerProof.status()).toBe(200);
  expect((await ownerProof.body()).toString()).toContain("%PDF-1.7");

  const otherContext = await browser!.newContext();
  const otherPage = await otherContext.newPage();
  const otherPhone = `081${(Date.now() + 1).toString().slice(-9)}`;
  await registerResident(otherPage, `Warga Lain ${Date.now()}`, otherPhone, "654321");
  await approveResident(page, otherPhone);
  await signInResident(otherPage, otherPhone, "654321");
  const outsiderProof = await otherPage.request.get(rejectedProofHref!);
  expect(outsiderProof.status()).toBe(404);

  await page.goto("/dashboard/bills");
  const rejectedPayment = page.locator('[aria-label="Riwayat pembayaran"] .role-card')
    .filter({ hasText: rejectedReference });
  await rejectedPayment.getByLabel("Alasan penolakan").fill("Bukti transfer tidak terbaca.");
  await rejectedPayment.getByRole("button", { name: "Tolak transfer" }).click();
  await expect(rejectedPayment.getByText("Ditolak", { exact: true })).toBeVisible();

  await residentPage.reload();
  const retryBill = residentPage.locator('[aria-label="Tagihan"] li').filter({ hasText: serviceName });
  const verifiedReference = `TRX-SETUJU-${Date.now()}`;
  await retryBill.getByLabel("Nomor referensi transfer").fill(verifiedReference);
  await retryBill.locator('input[name="proof"]').setInputFiles({
    name: "bukti-transfer.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("%PDF-1.7\nBukti transfer baru"),
  });
  await retryBill.getByRole("button", { name: "Kirim bukti transfer" }).click();
  await expect(residentPage.locator('[aria-label="Riwayat pembayaran"] li')
    .filter({ hasText: verifiedReference })
    .getByText("Transfer · Menunggu verifikasi", { exact: false })).toBeVisible();

  await page.goto("/dashboard/bills");
  const pendingPayment = page.locator('[aria-label="Riwayat pembayaran"] .role-card')
    .filter({ hasText: verifiedReference });
  await pendingPayment.getByRole("button", { name: "Verifikasi transfer" }).click();
  await expect(pendingPayment.getByText("Terverifikasi", { exact: true })).toBeVisible();
  const paidBill = page.locator('[aria-label="Daftar tagihan"] .role-card')
    .filter({ hasText: customerCode! })
    .filter({ hasText: currentPeriod });
  await expect(paidBill.getByText("Lunas", { exact: true })).toBeVisible();
  await residentPage.reload();
  await expect(residentPage.locator('[aria-label="Tagihan"] li')
    .filter({ hasText: serviceName })
    .getByText(`Lunas · Periode ${currentPeriod}`)).toBeVisible();

  await page.goto("/dashboard/bills");
  await page.locator("#bill-customer-code").fill(customerCode!);
  await page.locator("#bill-service").selectOption({ label: serviceName });
  await page.locator("#bill-period").fill(nextPeriod);
  await page.locator("#bill-due-date").fill(dueDateFor(nextPeriod));
  await page.getByRole("button", { name: "Buat tagihan" }).click();
  await expect(page.getByText("Tagihan berhasil dibuat.", { exact: true })).toBeVisible();
  const cashBill = page.locator('[aria-label="Daftar tagihan"] .role-card')
    .filter({ hasText: customerCode! })
    .filter({ hasText: nextPeriod });
  await cashBill.getByRole("button", { name: "Catat pembayaran tunai" }).click();
  await expect(cashBill.getByText("Lunas", { exact: true })).toBeVisible();
  await expect(page.locator('[aria-label="Riwayat pembayaran"] .role-card')
    .filter({ hasText: customerCode! })
    .filter({ hasText: nextPeriod })
    .getByText("Terverifikasi", { exact: true })).toBeVisible();
  const verifiedCash = page.locator('[aria-label="Riwayat pembayaran"] .role-card')
    .filter({ hasText: customerCode! })
    .filter({ hasText: nextPeriod });
  await verifiedCash.getByLabel("Alasan pembatalan pembayaran").fill("Pembayaran tercatat pada tagihan yang keliru.");
  await verifiedCash.getByRole("button", { name: "Batalkan pembayaran" }).click();
  await expect(verifiedCash.getByText("Dibatalkan", { exact: true })).toBeVisible();
  await expect(cashBill.getByText("Belum dibayar", { exact: true })).toBeVisible();

  await otherContext.close();
  await residentContext.close();
});
