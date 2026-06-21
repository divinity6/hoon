import { test, expect } from "@playwright/test";

test("홈 페이지가 정상적으로 렌더링된다", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/hoon/);
});
