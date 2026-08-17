import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // 순수 로직 단위 테스트 — 소스 옆 코로케이션된 *.test.ts만 대상 (e2e는 Playwright)
    include: ["src/**/*.test.ts"],
    environment: "node",
  },
});
