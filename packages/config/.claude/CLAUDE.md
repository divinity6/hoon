# @hoon/config

공유 설정 패키지. tsconfig, eslint, tailwind, playwright 설정 제공.

## 제공하는 설정

### tsconfig
- `@hoon/config/tsconfig/base` — strict, skipLibCheck 등 공통 옵션
- `@hoon/config/tsconfig/nextjs` — Next.js용 (apps/mum-mu-frontend에서 사용)
- `@hoon/config/tsconfig/react-library` — React 컴포넌트 패키지용
- `@hoon/config/tsconfig/library` — 순수 TS 패키지용 (React 없음, packages/aws에서 사용)

### ESLint
- `@hoon/config/eslint` — airbnb 스타일 rules 객체 export (`no-explicit-any: error` 포함)
- `@hoon/config/eslint/library` — 공유 TS 라이브러리용 flat config (packages/ui·utils·aws에서 사용)
  - typescript-eslint recommended + prettier + `no-explicit-any: error`
  - export 함수 JSDoc 필수 (`jsdoc/require-jsdoc` publicOnly + require-param + require-returns)
- `@hoon/config/eslint/node` — Node.js CJS용 flat config (apps/mum-mu-cdn Lambda에서 사용)
  - CJS 파싱은 `*.js`/`*.cjs`에만 적용, `*.mjs`는 ESM
  - 워크스페이스 밖에서는 패키지명 대신 상대경로로 import (`../../packages/config/eslint/node.mjs`)
- flat config 전용 (FlatCompat 미사용)
- `apps/mum-mu-frontend/eslint.config.mjs`에서 `eslint-config-next` + prettier + base rules 조합으로 사용
  - error 레벨 `@typescript-eslint/*` 규칙은 같은 config 객체에 플러그인 정의 필요 — next config의 인스턴스를 재사용

### Tailwind
- `@hoon/config/tailwind` — `@theme inline` CSS variables 정의
- `tailwindcss import` 없음 (apps/mum-mu-frontend/app/globals.css에서만 선언)

### Playwright
- `@hoon/config/playwright` — e2e 테스트 공통 설정

### Vitest
- `@hoon/config/vitest` — 단위 테스트 공통 설정 (`createBaseVitestConfig`: node 환경, `src/**/*.test.ts` 코로케이션)
- 사용처의 `vitest.config.mts`에서 `defineConfig({ ...createBaseVitestConfig() })`로 spread 후 필요 항목만 덮어쓰기

## 주의사항
- tsup용 tsconfig는 `.json` 확장자 명시 필요 (자동 추가 안 됨)
- packages/ui, packages/utils → 상대경로로 extends
- apps/mum-mu-frontend → 패키지명으로 extends (`@hoon/config/tsconfig/nextjs`)
