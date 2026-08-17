import { test, expect } from "@playwright/test";

// 실제 업로드는 프로덕션 S3 쓰기라 e2e에서 실행하지 않는다 — 스모크만 유지
test("이미지 업로드 페이지가 정상적으로 렌더링된다", async ({ page }) => {
  await page.goto("/sample/upload");
  await expect(page.getByRole("heading", { name: "이미지 업로드" })).toBeVisible();
  await expect(page.getByText("클릭하여 이미지 선택")).toBeVisible();
});
