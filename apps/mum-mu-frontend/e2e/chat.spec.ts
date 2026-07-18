import { test, expect } from "@playwright/test";

test("채팅 페이지가 정상적으로 렌더링된다", async ({ page }) => {
  await page.goto("/chat");
  await expect(page.getByPlaceholder("무엇이든 물어보세요")).toBeVisible();
});

test("채팅 입력창에 메시지를 보내면 대화 뷰로 전환된다", async ({ page }) => {
  await page.goto("/chat");
  const composer = page.getByPlaceholder("무엇이든 물어보세요");
  await expect(composer).toBeVisible();
  await composer.fill("안녕하세요");
  await composer.press("Enter");
  await expect(page.getByText("안녕하세요", { exact: true })).toBeVisible();
  await expect(page.getByText(/아직 챗봇을 준비 중/)).toBeVisible();
});
