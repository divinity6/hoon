# mum-mu-frontend 기술 스택

## 핵심 스택
- Next.js 16, React 19, TypeScript 5
- Tailwind CSS v4 (CSS 기반 설정, tailwind.config.ts 없음)
- shadcn/ui 스타일 컴포넌트 (Radix UI + CVA 0.6.x + cn)
- 상태관리: Zustand 5
- 빌드: Turbopack (dev), Next.js standalone (prod)

## Tailwind CSS v4 주의사항
- `@import "tailwindcss"` 선언은 `app/globals.css` 에서만
- `packages/config/tailwind/index.css` 는 `@theme inline` + CSS variables만 정의
- `packages/ui` 소스 스캔: `@source "../../packages/ui/src"` in globals.css

## ESLint 설정
- `eslint.config.mjs` — flat config, `eslint-config-next` + prettier + `@hoon/config/eslint` rules
- FlatCompat 제거 완료 (eslint-plugin-react@7.37+ circular reference 이슈로)
- airbnb 스타일 규칙 적용 (대부분 off, 주요 규칙만 활성)
- prettier: `.prettierrc` 기준 (`singleQuote: false`, `semi: true`, `printWidth: 100`)
