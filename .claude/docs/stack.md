# 공통 기술 스택

## 모노레포 공통
- Node.js 22 (nvm, `.nvmrc`) — Dockerfile·CI도 동일 버전 (AWS SDK v3가 2027년 1월부터 Node ≥22 요구)
- pnpm 9.x (패키지 매니저)
- Turborepo (모노레포 빌드 오케스트레이션)
- TypeScript 5
- 빌드: tsup (packages)

## CVA (class-variance-authority)
- 버전 `0.6.x` 고정
- 0.7.x는 shadcn/ui 스타일 코드와 타입 호환 안 됨

## 코드 품질 도구
- ESLint: `pnpm lint` / 자동 수정: `pnpm lint --fix`
- Prettier: `.prettierrc` 기준 (`singleQuote: false`, `semi: true`, `printWidth: 100`)
- PostToolUse 훅: `.ts|tsx|js|jsx|mjs|mts` 수정 시 prettier → eslint 자동 실행
- PreCompact 훅: 컨텍스트 압축 직전 알림 + 관련 문서 자동 업데이트

## 테스트 도구
- 단위 테스트: Vitest (`pnpm test`) — base 설정 `@hoon/config/vitest`, 소스 옆 `*.test.ts` 코로케이션
- e2e: Playwright (`pnpm test:e2e`, mum-mu-frontend) — base 설정 `@hoon/config/playwright`
- 층별 테스트 의무·`test.todo` 면제 규칙: [conventions.md](conventions.md) 테스트 섹션 참고
- CI Verify에 Test 단계 포함 (lint · type-check · test · build)

## 앱별 스택
각 앱의 `.claude/docs/stack.md` 참고:
- [apps/mum-mu-frontend](../../apps/mum-mu-frontend/.claude/docs/stack.md)
