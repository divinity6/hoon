import { test, expect } from "@playwright/test";

test("홈(대문) 페이지가 정상적으로 렌더링된다", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/hoon/);
  await expect(page.getByRole("heading", { name: "kombiniert" })).toBeVisible();
  await expect(page.getByText("front-end developer_Jeon sehoon")).toBeVisible();
});

test("상단 navigator로 각 페이지에 이동할 수 있다", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "주요 페이지" });
  await nav.getByRole("link", { name: /Timeline/ }).click();
  await expect(page).toHaveURL(/\/perf\/timeline$/);
  await expect(nav.getByRole("link", { name: /Timeline/ })).toHaveAttribute("aria-current", "page");
  await nav.getByRole("link", { name: /Chat/ }).click();
  await expect(page).toHaveURL(/\/chat$/);
  await nav.getByRole("link", { name: "Main" }).click();
  await expect(page).toHaveURL(/\/$/);
});
