import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("invited visitor completes the unknown-time alpha journey", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /astrology that shows its work/i })).toBeVisible();
  await page.getByRole("button", { name: /see my chart/i }).click();
  await page.getByLabel(/i confirm i am 18/i).check();
  await page.getByLabel(/birth date/i).fill("1990-07-01");
  await page.getByLabel(/birth place/i).fill("London, United Kingdom");
  await page.getByLabel(/i don.t know my birth time/i).check();
  await page.getByRole("button", { name: /confirm place and continue/i }).click();
  await expect(page.getByText(/houses and rising sign are omitted/i)).toBeVisible();
  await page.getByRole("button", { name: /show my reading/i }).click();
  await page.getByRole("button", { name: /why this insight/i }).click();
  await expect(page.getByText(/chart facts hash/i)).toBeVisible();
  await expect(page.getByRole("textbox", { name: /ask anything/i })).toHaveCount(0);

  const accessibility = await new AxeBuilder({ page }).analyze();
  expect(
    accessibility.violations.filter(({ impact }) => impact === "serious" || impact === "critical"),
  ).toEqual([]);
});

test("the first controls are keyboard reachable", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: /astrogeek home/i })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: /why this insight/i })).toBeFocused();
});
