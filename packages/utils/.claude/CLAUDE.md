# @hoon/utils

순수 TypeScript 유틸 패키지. React 의존성 없음.

## 현재 유틸
- `cn(...inputs)` — clsx + tailwind-merge 조합으로 클래스 병합
- `formatDate(date, locale?)` — Intl.DateTimeFormat 기반 날짜 포맷 (기본: ko-KR)

## 유틸 추가 방법
1. `src/<name>.ts` 작성
2. `src/index.ts` 에 `export * from './<name>'` 추가

## 빌드·테스트
- `pnpm build` → tsup으로 `dist/` 생성
- tsconfig: `../../packages/config/tsconfig/react-library.json`
- `pnpm test` → Vitest (`@hoon/config/vitest` spread, 소스 옆 `*.test.ts` 코로케이션) — 유틸 추가 시 단위 테스트 필수 (conventions.md 층별 테스트 의무)

## 배포 (CodeArtifact)
- `private` 필드 없음 → CodeArtifact publish 대상 (`@hoon/aws`, `@hoon/config`는 `private: true`라 제외)
- 현재 퍼블리시 버전: `0.1.1`
- 배포 전 `package.json` 버전 bump 필수 (같은 버전 덮어쓰기 불가)
- GitHub Actions → **Publish Packages to CodeArtifact** → `main` 브랜치로 수동 실행
