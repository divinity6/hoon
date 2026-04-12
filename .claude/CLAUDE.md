# CLAUDE.md — 포트폴리오 프로젝트 컨텍스트

## 프로젝트 개요
pnpm + Turborepo 기반 모노레포 포트폴리오. Next.js 16 App Router + TypeScript + Tailwind CSS v4.

## 패키지 구조
```
apps/web          → @hoon/web (Next.js 16, React 19)
packages/ui       → @hoon/ui (공유 React 컴포넌트, shadcn 스타일)
packages/utils    → @hoon/utils (cn, formatDate 등 순수 TS 유틸)
packages/config   → @hoon/config (tsconfig, eslint, tailwind CSS 공유)
```

## 기술 스택
- Next.js 16, React 19, TypeScript 5
- Tailwind CSS v4 (CSS 기반 설정, tailwind.config.ts 없음)
- shadcn/ui 스타일 컴포넌트 (Radix UI + CVA 0.6.x + cn)
- 상태관리: Zustand 5
- 빌드: tsup (packages), Turbopack (apps/web dev)
- Node.js 20 (nvm)

## 주요 컨벤션

### 컴포넌트 추가
- `packages/ui/src/components/` 에 추가
- Radix UI + CVA + `cn()` 조합
- `packages/ui/src/index.ts` 에 export 추가

### 유틸 추가
- `packages/utils/src/` 에 추가
- `packages/utils/src/index.ts` 에 export 추가

### 스타일링
- `cn()` 유틸로 클래스 병합 (`@hoon/utils`)
- CSS 변수: `packages/config/tailwind/index.css` 에서 관리

## 주의사항

### Tailwind CSS v4
- `@import "tailwindcss"` 선언은 `apps/web/app/globals.css` 에서만
- `packages/config/tailwind/index.css` 는 `@theme inline` + CSS variables만 정의 (tailwindcss import 없음)
- `packages/ui` 소스 스캔: `@source "../../packages/ui/src"` in globals.css

### tsconfig extends
- 패키지명으로 참조: `"extends": "@hoon/config/tsconfig/nextjs"` (Next.js 16에서 Turbopack 버그 해결됨)
- `packages/ui`, `packages/utils` 내부에서는 상대경로 유지: `"extends": "../../packages/config/tsconfig/react-library.json"`
- tsup용 tsconfig는 `.json` 확장자 포함해서 쓸 것 (tsup의 `load-tsconfig`는 확장자 자동 추가 안 함)

### CVA (class-variance-authority)
- 버전 `0.6.x` 고정 (0.7.x는 shadcn/ui 스타일 코드와 타입 호환 안 됨)

## 커밋 컨벤션
```
[ 카테고리 ][ 범위 ] 내용
예) [ feat ][ ui ] Button 컴포넌트 추가
    [ fix ][ web ] 레이아웃 패딩 수정
    [ chore ][ config ] tsconfig 설정 업데이트
```
