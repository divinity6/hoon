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
  - **앱 내부 컴포넌트·훅·비자명한 함수 상단** → 1~2줄 역할 요약 JSDoc (무엇이고 언제 쓰는지 — 본문 없이 파악 가능하게)
  - **인라인 주석** → WHY가 비명백할 때만 — 의도·제약·트레이드오프 등 코드가 표현 못 하는 것만 (예: IME `isComposing` 처리 이유)
  - **금지**: 이름을 되풀이하는 주석 (`// 버튼을 렌더링한다` ❌) — 그런 주석이 필요해 보이면 주석 대신 이름을 고칠 것

## 컴포넌트 구조·네이밍 (3층 체계)

컴포넌트는 소속 층에 따라 위치와 이름이 정해진다. **이름은 소속(관할)을 보장하고, 실제 참조 목록은 검색/경로의 몫이다.**

| 층 | 위치 | 네이밍 | 예시 |
|----|------|--------|------|
| 라우트 전용 | `app/(라우트)/components/` | `<라우트><역할>` | `ChatClient`, `ChatComposer` |
| 도메인 공유 | `src/features/<도메인>/` | `<도메인><역할>` | `useChat`, `ChatMessage` 타입 |
| 범용 UI | `packages/ui`, `src/components/` | 순수 역할명 | `Button`, `Spinner` |

### 네이밍 규칙
- `page.tsx`는 `<라우트>Page` (서버 컴포넌트, 얇은 진입점) — `export default function HomePage()`
- 클라이언트 경계 루트는 `<라우트>Client` (`"use client"`, 상태 관리 + 조립)
- 역할명은 UI 영역 기준 복합어 허용 (`HomeSearchBar`) — 단, **부모 컴포넌트명·예약 접미사(Page/Client)는 자식 이름에 상속 금지** (`HomeClientComposer` ❌)
- 층 표시용 접두사 금지 (`FeatureChat`, `DomainChat` ❌) — 층 구분은 라우트 목록 + lint 경계가 담당

### 승격 규칙 (이사 = 개명)
- 라우트 전용 컴포넌트가 **두 번째 라우트에서 필요해지는 순간** `features/<도메인>/`으로 이동 + 도메인 접두사로 리네이밍 (`HomeMessages` → `ChatMessages`) — 라우트명 = 도메인명이면 이름 그대로 이사만 (`app/chat/components/ChatMessages` → `features/chat/ChatMessages`)
- 도메인 컴포넌트에서 도메인 지식이 완전히 사라지면 그때 범용 층으로 승격 (`Composer`) — 두 번째 사용처가 나오기 전 선제 추상화 금지
- 판별 테스트: props/내부에 도메인 단어(message, chat 등)가 등장하면 도메인 층까지만
- **라우트명 = 도메인명이어도 화면 조립은 라우트 층에 남긴다** — features에는 여러 화면이 공유 가능한 자산(상태 훅·타입·승격된 컴포넌트)만 둔다. features는 "기능의 전부"가 아니라 "기능 중 공유 가능한 부분"이므로 초기에 얇은 것이 정상
  - 판별 테스트: **다른 라우트가 import하면 버그인 컴포넌트는 라우트 층** (`ChatClient`는 `app/chat/components/`, `useChat`은 `features/chat/`)
  - 근거: features는 barrel로 전부 공개되는 층이라 "라우트 밖 import 금지" lint 경계를 걸 수 없음 — 페이지 전용 컴포넌트를 두면 이름 규율로만 지켜야 하는 상태가 됨

### Web Worker
- 워커 파일과 그 메시지 타입은 도메인 로직이므로 `features/<도메인>/`에 코로케이션 (`parse.worker.ts`)
- 워커 파일은 barrel로 export하지 않음 — 같은 feature의 훅이 `new Worker(new URL("./x.worker.ts", import.meta.url))`로만 참조

### 경계 강제 (lint)
`apps/mum-mu-frontend/eslint.config.mjs`의 `no-restricted-imports`가 차단:
- `features/` 내부 파일 직접 import 금지 → `index.ts`(barrel)를 통해서만 (`@/features/chat`)
- 라우트 전용 컴포넌트를 해당 라우트 밖에서 import 금지 — `app/**/components` 전체에 일반화된 패턴이라 **새 라우트 추가 시 lint 수정 불필요** (별칭·`../` 상향·`./하위라우트/` 하향 경로 모두 차단)
- 자기 라우트의 컴포넌트는 상대경로 `./components/`로만 import — 별칭(`@/app/...`) self-import도 차단됨

### export 규칙
- **named export만 사용** — 정본 이름 강제, barrel 재수출·리네임 리팩토링에 유리
- `export default`는 프레임워크 예약 파일(`page.tsx`, `layout.tsx` 등)에만

## 컴포넌트 추가 (범용 UI)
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
