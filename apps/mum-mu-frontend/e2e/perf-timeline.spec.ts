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

test("트랙을 드래그하면 구간이 선택되고 통계·확대·초기화가 동작한다", async ({ page }) => {
  await page.goto("/perf/timeline");
  await page
    .locator('input[type="file"]')
    .setInputFiles(path.join(__dirname, "fixtures/recording-mini.json"));
  await expect(page.getByRole("heading", { name: "CPU 사용률" })).toBeVisible();

  const axis = page.getByRole("img", { name: "시간축" });
  const box = await axis.boundingBox();
  if (!box) {
    throw new Error("시간축을 찾지 못했습니다.");
  }
  // 플롯 영역은 viewBox 800 중 좌측 150 여백 이후 — 컨테이너 % 좌표로 환산
  const plotLeft = box.x + box.width * (150 / 800);
  const plotWidth = box.width * (638 / 800);
  const y = box.y + box.height + 60;

  await page.mouse.move(plotLeft + plotWidth * 0.2, y);
  await page.mouse.down();
  await page.mouse.move(plotLeft + plotWidth * 0.6, y, { steps: 5 });
  await page.mouse.up();
  await expect(page.getByText("선택 구간", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "선택 구간 확대" }).click();
  await expect(page.getByText("확대 중")).toBeVisible();
  await expect(page.getByText("보이는 구간", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "전체 보기" }).click();
  await expect(page.getByText("확대 중")).toHaveCount(0);
});
