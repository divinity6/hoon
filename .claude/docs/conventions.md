# 컨벤션

## 컴포넌트 추가
- `packages/ui/src/components/` 에 추가
- Radix UI + CVA + `cn()` 조합
- `packages/ui/src/index.ts` 에 export 추가

## 유틸 추가
- `packages/utils/src/` 에 추가
- `packages/utils/src/index.ts` 에 export 추가

## 스타일링
- `cn()` 유틸로 클래스 병합 (`@hoon/utils`)
- CSS 변수: `packages/config/tailwind/index.css` 에서 관리

## 코드 품질
- ESLint: `pnpm lint` 로 실행 / 자동 수정: `pnpm lint --fix`
- Prettier: `pnpm exec prettier --write <파일>` 로 실행
- `.ts|tsx|js|jsx|mjs|mts` 파일 수정 시 prettier → eslint 순서로 PostToolUse 훅 자동 실행 (`settings.local.json`)

## AWS 유틸 추가
- `packages/aws/src/` 에 추가
- `packages/aws/src/index.ts` 에 export 추가
- Dockerfile `COPY packages/aws/package.json` 라인 이미 추가됨
