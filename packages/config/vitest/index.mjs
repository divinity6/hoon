// @ts-check

/**
 * 공통 Vitest 단위 테스트 설정 — 소스 옆 코로케이션된 *.test.ts를 node 환경에서 실행한다.
 * 사용처에서 defineConfig에 spread 후 필요한 항목만 덮어쓴다.
 *
 * @returns {import('vitest/config').ViteUserConfig} 공통 설정 객체
 */
export const createBaseVitestConfig = () => ({
  test: {
    include: ["src/**/*.test.ts"],
    environment: "node",
  },
});
