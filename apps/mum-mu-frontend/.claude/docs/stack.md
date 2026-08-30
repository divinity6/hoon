# mum-mu-frontend 기술 스택

## 핵심 스택
- Next.js 16, React 19, TypeScript 5
- Tailwind CSS v4 (CSS 기반 설정, tailwind.config.ts 없음)
- shadcn/ui 스타일 컴포넌트 (Radix UI + CVA 0.6.x + cn)
- 상태관리: Zustand 5
- 빌드: dev는 webpack 고정(`next dev --webpack`, Turbopack이 pnpm 모노레포에서 패닉), prod는 Turbopack(Next 16 기본) + standalone 출력
- 번들 크기 확인: `pnpm size` — Next 16이 빌드 출력의 Size/First Load JS 컬럼을 제거해서(vercel/next.js#83815) 자체 스크립트로 대체

## 폰트
- SUIT(라틴·숫자) `next/font/local` 서브셋 24KB + Pretendard(한글) dynamic subset self-host — 상세·라이선스는 [design.md](design.md)
- `next/font`는 unicode-range 분할을 지원하지 않아 Pretendard는 `layout.tsx`에서 `<link>` 수동 연결 (`@next/next/no-css-tags` disable, 사유 주석)

## Tailwind CSS v4 주의사항
- `@import "tailwindcss"` 선언은 `app/globals.css` 에서만
- `packages/config/tailwind/index.css` 는 `@theme inline` + CSS variables만 정의
- `packages/ui` 소스 스캔: `@source "../../packages/ui/src"` in globals.css

## ESLint 설정
- `eslint.config.mjs` — flat config, `eslint-config-next` + prettier + `@hoon/config/eslint` rules
- FlatCompat 제거 완료 (eslint-plugin-react@7.37+ circular reference 이슈로)
- airbnb 스타일 규칙 적용 (대부분 off, 주요 규칙만 활성)
- prettier: `.prettierrc` 기준 (`singleQuote: false`, `semi: true`, `printWidth: 100`)
