# @hoon/config

공유 설정 패키지. tsconfig, eslint, tailwind, playwright 설정 제공.

## 제공하는 설정

### tsconfig
- `@hoon/config/tsconfig/base` — strict, skipLibCheck 등 공통 옵션
- `@hoon/config/tsconfig/nextjs` — Next.js용 (apps/mum-mu-frontend에서 사용)
- `@hoon/config/tsconfig/react-library` — React 컴포넌트 패키지용
- `@hoon/config/tsconfig/library` — 순수 TS 패키지용 (React 없음, packages/aws에서 사용)

### ESLint
- `@hoon/config/eslint` — airbnb 스타일 rules 객체 export
- flat config 전용 (FlatCompat 미사용)
- `apps/mum-mu-frontend/eslint.config.mjs`에서 `eslint-config-next` + prettier + base rules 조합으로 사용

### Tailwind
- `@hoon/config/tailwind` — `@theme inline` CSS variables 정의
- `tailwindcss import` 없음 (apps/mum-mu-frontend/app/globals.css에서만 선언)

### Playwright
- `@hoon/config/playwright` — e2e 테스트 공통 설정

## 주의사항
- tsup용 tsconfig는 `.json` 확장자 명시 필요 (자동 추가 안 됨)
- packages/ui, packages/utils → 상대경로로 extends
- apps/mum-mu-frontend → 패키지명으로 extends (`@hoon/config/tsconfig/nextjs`)
