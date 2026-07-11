# 컨벤션

## 코드 작성 규칙
- TypeScript `any` 사용 금지
- 함수 선언 스타일:
  - **훅·일반 함수(유틸 포함)** → 화살표 함수
    ```ts
    export const useChat = () => { ... };
    export const cn = (...inputs: ClassValue[]) => { ... };
    ```
  - **React 컴포넌트** → `function` 선언식
    ```tsx
    export function ChatHome() { ... }
    ```
  - **Next.js 예약 export** (route handler `GET`/`POST` 등) → Next 공식 관례인 `function` 선언식 유지
- `if` 문은 단일 라인이라도 항상 중괄호 사용
  ```js
  // ❌
  if (f) normalized.set("f", f);
  // ✅
  if (f) {
    normalized.set("f", f);
  }
  ```
- 주석 규칙:
  - **공유 패키지 export 함수** (`@hoon/aws`, `@hoon/utils`, `@hoon/ui`) → JSDoc 필수 (역할, @param, @returns)
  - **앱 내부 함수** (`mum-mu-frontend`, `mum-mu-cdn` 등) → WHY가 비명백할 때만 인라인 주석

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

## AWS 유틸 추가
- `packages/aws/src/` 에 추가
- `packages/aws/src/index.ts` 에 export 추가
- Dockerfile `COPY packages/aws/package.json` 라인 이미 추가됨
