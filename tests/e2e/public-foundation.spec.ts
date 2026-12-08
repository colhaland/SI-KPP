import { expect, test } from "@playwright/test";

test("halaman publik dan health check dapat diakses", async ({ page, request }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Pengelolaan KPP yang terintegrasi" })).toBeVisible();

  const health = await request.get("/api/health");
  expect(health.ok()).toBeTruthy();
  await expect(health.json()).resolves.toMatchObject({ status: "ok" });
});
