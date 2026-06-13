# 기술 스택

## 핵심 스택
- Next.js 16, React 19, TypeScript 5
- Tailwind CSS v4 (CSS 기반 설정, tailwind.config.ts 없음)
- shadcn/ui 스타일 컴포넌트 (Radix UI + CVA 0.6.x + cn)
- 상태관리: Zustand 5
- 빌드: tsup (packages), Turbopack (apps/mum-mu-frontend dev)
- Node.js 20 (nvm)

## Tailwind CSS v4 주의사항
- `@import "tailwindcss"` 선언은 `apps/mum-mu-frontend/app/globals.css` 에서만
- `packages/config/tailwind/index.css` 는 `@theme inline` + CSS variables만 정의 (tailwindcss import 없음)
- `packages/ui` 소스 스캔: `@source "../../packages/ui/src"` in globals.css

## tsconfig extends 주의사항
- 패키지명으로 참조: `"extends": "@hoon/config/tsconfig/nextjs"` (Next.js 16에서 Turbopack 버그 해결됨)
- `packages/ui`, `packages/utils` 내부에서는 상대경로 유지: `"extends": "../../packages/config/tsconfig/react-library.json"`
- tsup용 tsconfig는 `.json` 확장자 포함해서 쓸 것 (tsup의 `load-tsconfig`는 확장자 자동 추가 안 함)

## ESLint 설정
- `packages/config/eslint/index.js` — 규칙(rules)만 export (flat config에서 직접 사용)
- `apps/mum-mu-frontend/eslint.config.mjs` — `eslint-config-next` (flat config) + prettier + base rules 조합
- FlatCompat 제거 완료 (eslint-plugin-react@7.37+ circular reference 이슈로)
- airbnb 스타일 규칙 적용 (대부분 off, 주요 규칙만 활성)
- prettier: `.prettierrc` 기준 (`singleQuote: false`, `semi: true`, `printWidth: 100`)
- PostToolUse 훅: `.ts|tsx|js|jsx|mjs|mts` 수정 시 prettier → eslint 자동 실행 (`settings.local.json`)
- PreCompact 훅: 컨텍스트 압축 직전 알림 + 관련 문서 자동 업데이트 (`settings.local.json`)

## packages/aws
- `@hoon/aws` — AWS SDK 유틸 패키지 (private)
- `invalidateCloudFrontCache(distributionId, paths)` — CloudFront 캐시 무효화
- tsconfig: `moduleResolution: "node16"`, `module: "node16"` (AWS SDK 타입 호환)
- Dockerfile에 `packages/aws/package.json` COPY 추가 완료

## CVA (class-variance-authority)
- 버전 `0.6.x` 고정
- 0.7.x는 shadcn/ui 스타일 코드와 타입 호환 안 됨
