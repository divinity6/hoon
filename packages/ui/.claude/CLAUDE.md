# @hoon/ui

공유 React 컴포넌트 패키지. shadcn/ui 스타일 (Radix UI + CVA + cn).

## 현재 컴포넌트
- `Button` — CVA 기반 버튼, variant/size 지원

## 컴포넌트 추가 방법
1. `src/components/<name>.tsx` 작성 (Radix UI + CVA + cn 조합)
2. `src/index.ts` 에 `export * from './components/<name>'` 추가

## 패턴
```tsx
import { cva } from 'class-variance-authority'
import { cn } from '@hoon/utils'

const variants = cva('base-class', {
  variants: { variant: { default: '...' } },
  defaultVariants: { variant: 'default' },
})
```

## 빌드
- `pnpm build` → tsup으로 `dist/` 생성
- tsconfig: `../../packages/config/tsconfig/react-library.json`

## 배포 (CodeArtifact)
- `private` 필드 없음 → CodeArtifact publish 대상 (`@hoon/aws`, `@hoon/config`는 `private: true`라 제외)
- 현재 퍼블리시 버전: `0.1.1`
- 배포 전 `package.json` 버전 bump 필수 (같은 버전 덮어쓰기 불가)
- GitHub Actions → **Publish Packages to CodeArtifact** → `main` 브랜치로 수동 실행
