import { test, expect } from "@playwright/test";

test.describe("OpenSign E2E", () => {
  test("home page loads with navigation", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("navigation")).toBeVisible();
    await expect(page.locator("#main-content")).toBeVisible();
  });

  test("settings page persists language selection", async ({ page }) => {
    await page.goto("/settings");
    await page.getByLabel(/Language|Язык/i).click();
    await page.getByRole("option", { name: "Русский" }).click();
    await page.getByRole("button", { name: /Save|Сохранить/i }).click();
    await page.reload();
    await expect(page.getByLabel(/Language|Язык/i)).toBeVisible();
  });

  test("health check API returns ok", async ({ request }) => {
    const response = await request.get("/api/health");
    expect(response.ok()).toBeTruthy();
    const body = (await response.json()) as { status: string };
    expect(body.status).toBe("ok");
  });

  test("offline page renders", async ({ page }) => {
    await page.goto("/~offline");
    await expect(page.getByRole("heading")).toBeVisible();
  });
});
