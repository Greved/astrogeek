import { expect, test } from "@playwright/test";

test("founder support screen starts redacted and requests an audited lookup", async ({ page }) => {
  await page.goto("/admin");
  await expect(page.getByRole("heading", { name: /founder support/i })).toBeVisible();
  await expect(
    page.getByText(/private reflections and email addresses are never shown/i),
  ).toBeVisible();
  await expect(page.getByRole("textbox", { name: /reading id/i })).toBeVisible();
  await expect(page.getByText(/chart facts hash/i)).toHaveCount(0);
});
