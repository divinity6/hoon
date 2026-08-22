import { test, expect } from "@playwright/test";
import path from "node:path";

test("타임라인 분석 페이지가 정상적으로 렌더링된다", async ({ page }) => {
  await page.goto("/perf/timeline");
  await expect(page.getByRole("heading", { name: "Safari 타임라인 성능 분석" })).toBeVisible();
  await expect(page.getByText("recording JSON을 여기에 놓거나 클릭해서 선택")).toBeVisible();
});

test("recording 파일을 넣으면 워커 파싱을 거쳐 분석 결과가 표시된다", async ({ page }) => {
  await page.goto("/perf/timeline");
  await page
    .locator('input[type="file"]')
    .setInputFiles(path.join(__dirname, "fixtures/recording-mini.json"));

  await expect(page.getByText("기록 시간")).toBeVisible();
  await expect(page.getByText("e2e 미니 기록", { exact: false })).toBeVisible();
  await expect(page.getByRole("heading", { name: "CPU 사용률" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "메모리" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "이벤트 타임라인" })).toBeVisible();
  await expect(page.getByText("JS 힙 최대")).toBeVisible();
  // 100ms짜리 스크립트가 롱태스크로 잡혀야 한다
  await expect(page.getByText("timer-fired — e2e-long-task")).toBeVisible();
});
