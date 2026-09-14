import { test, expect } from "@playwright/test";

test("홈(대문) 페이지가 정상적으로 렌더링된다", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/hoon/);
  await expect(page.getByRole("heading", { name: "mummu", exact: true })).toBeVisible();
  await expect(page.getByText("front-end developer_Jeon sehoon")).toBeVisible();
});

test("상단 navigator로 각 페이지에 이동할 수 있다", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "주요 페이지" });
  await nav.getByRole("link", { name: /Performance/ }).click();
  await expect(page).toHaveURL(/\/perf\/timeline$/);
  await expect(nav.getByRole("link", { name: /Performance/ })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await nav.getByRole("link", { name: "Main" }).click();
  await expect(page).toHaveURL(/\/$/);
});

test("경력·학력 섹션이 이력서 내용으로 렌더링된다", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Work experience" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "러너블", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "리마커블 소프트", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Education" })).toBeVisible();
  await expect(page.getByText("전남대학교 시각정보디자인 학사")).toBeVisible();
});

test("OG·SEO 메타 태그가 나간다", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", /mummu/);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    "content",
    /opengraph-image/,
  );
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
    "content",
    "summary_large_image",
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    /^https:\/\/mum-mu\.com\/?$/,
  );
});
