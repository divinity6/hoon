# 컨벤션

## 코드 작성 규칙
- TypeScript `any` 사용 금지
- 함수 선언 스타일:
  - **훅·일반 함수(유틸 포함)** → 화살표 함수
    ```ts
    export const useTimelineRecording = () => { ... };
    export const cn = (...inputs: ClassValue[]) => { ... };
    ```
  - **React 컴포넌트** → `function` 선언식
    ```tsx
    export function TimelineReport() { ... }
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
| 라우트 전용 | `app/(라우트)/_components/` 등 `_` 폴더 | `<라우트><역할>` | `TimelineClient`, `TimelineTracks` |
| 도메인 공유 | `src/features/<도메인>/` | `<도메인><역할>` | `useTimelineRecording`, `TimelineSummary` 타입 |
| 범용 UI | `packages/ui`, `src/components/` | 순수 역할명 | `Button`, `Spinner` |

### 라우트 비공개 폴더 (`_` 접두사)
- 라우트 전용 파일은 역할별 `_` 폴더에 둔다 — `_components/`(컴포넌트), `_constants/`(상수), `_lib/`(순수 함수·알고리즘), `_assets/`(컴포넌트가 import하는 이미지 등 — `public/`과의 구분 기준은 프론트 design.md), 필요 시 `_hooks/` 등 (2026-08-17 결정, `_lib`·`_assets`는 2026-09-05 추가)
- `_` 접두사는 Next.js App Router의 private folder 관례 — 라우팅 제외 + 미래 예약 폴더명 충돌 방지, lint는 접두사 하나로 모든 역할 폴더를 자동 보호
- import 방법: 자기 라우트에서 `./_components/X`, 비공개 폴더 사이에서는 형제 접근 `../_constants/X`만 허용
- 알려진 한계: 비공개 폴더 안에 하위 폴더를 파면 그 안에서 형제 비공개 폴더 접근(`../../_x`)이 lint에 차단됨 — 비공개 폴더는 평평하게 유지할 것

### 네이밍 규칙
- `page.tsx`는 `<라우트>Page` (서버 컴포넌트, 얇은 진입점) — `export default function HomePage()`
- **`Client` 접미사 = 서버 → 클라이언트 경계** (2026-09-05 재정의): 서버 컴포넌트(page·layout·서버 섹션)가 직접 import하는 `"use client"` 컴포넌트는 `<이름>Client`. 라우트 루트(`TimelineClient`·`UploadClient`)든 서버 페이지 안의 클라이언트 섬(`HomeMarkClient`·`SiteNavigatorClient`)이든 동일. 클라이언트 컴포넌트가 import하는 자식은 어차피 클라이언트라 접미사 없음(`HomeMarkScene`, 타임라인 차트들)
  - 근거: 이 경계에서만 props 직렬화 제약(함수·클래스 인스턴스·이벤트 핸들러 불가)이 걸리고 클라이언트 번들이 시작된다. `"use client"`는 파일을 열어야 보이지만 접미사는 import 자리에서 읽힌다
  - 이전 정의("라우트의 클라이언트 경계 루트")는 서버 페이지에 클라이언트 섬이 박힌 대문 구조를 설명하지 못해 교체. 기계 판정 가능("`use client` 없는 파일이 import하는 `use client` 파일은 이름이 Client로 끝난다") — 이름과 지시자 불일치를 잡는 lint는 decisions.md
- 역할명은 UI 영역 기준 복합어 허용 (`HomeSearchBar`) — 단, **부모 컴포넌트명·예약 접미사(Page/Client)는 자식 이름에 상속 금지** (`HomeClientComposer` ❌ — 단, 자식이 그 자체로 서버→클라이언트 경계면 자기 이름에 Client가 붙는 것이지 상속이 아님)
- 층 표시용 접두사 금지 (`FeatureTimeline`, `DomainTimeline` ❌) — 층 구분은 라우트 목록 + lint 경계가 담당

### 승격 규칙 (이사 = 개명)
- 라우트 전용 컴포넌트가 **두 번째 라우트에서 필요해지는 순간** `features/<도메인>/`으로 이동 + 도메인 접두사로 리네이밍 (`HomeImageList` → `UploadImageList`) — 라우트명 = 도메인명이면 이름 그대로 이사만 (`app/perf/timeline/_components/TimelineTracks` → `features/timeline/TimelineTracks`)
- 도메인 컴포넌트에서 도메인 지식이 완전히 사라지면 그때 범용 층으로 승격 (`Composer`) — 두 번째 사용처가 나오기 전 선제 추상화 금지
- 판별 테스트: props/내부에 도메인 단어(recording, upload 등)가 등장하면 도메인 층까지만
- **라우트명 = 도메인명이어도 화면 조립은 라우트 층에 남긴다** — features에는 여러 화면이 공유 가능한 자산(상태 훅·타입·승격된 컴포넌트)만 둔다. features는 "기능의 전부"가 아니라 "기능 중 공유 가능한 부분"이므로 초기에 얇은 것이 정상
  - 판별 테스트: **다른 라우트가 import하면 버그인 컴포넌트는 라우트 층** (`TimelineClient`는 `app/perf/timeline/_components/`, `useTimelineRecording`은 `features/timeline/`)
  - 근거: features는 barrel로 전부 공개되는 층이라 "라우트 밖 import 금지" lint 경계를 걸 수 없음 — 페이지 전용 컴포넌트를 두면 이름 규율로만 지켜야 하는 상태가 됨

### Web Worker
- 워커 파일과 그 메시지 타입은 도메인 로직이므로 `features/<도메인>/`에 코로케이션 (`parse.worker.ts`)
- 워커 파일은 barrel로 export하지 않음 — 같은 feature의 훅이 `new Worker(new URL("./x.worker.ts", import.meta.url))`로만 참조

### 경계 강제 (lint)
`apps/mum-mu-frontend/eslint.config.mjs`의 `no-restricted-imports`가 차단:
- `features/` 내부 파일 직접 import 금지 → `index.ts`(barrel)를 통해서만 (`@/features/timeline`)
- 라우트 비공개 폴더(`_*`)를 해당 라우트 밖에서 import 금지 — `app/.+/_` 접두사 패턴이라 **새 라우트·새 역할 폴더 추가 시 lint 수정 불필요** (별칭·`../` 상향·2단 이상 상향·`./하위/` 하향 경로 모두 차단, 위반 픽스처로 검증됨)
- 자기 라우트의 비공개 폴더는 상대경로(`./_components/`, 형제는 `../_constants/`)로만 import — 별칭(`@/app/...`) self-import도 차단됨
- 라우트 5개 이상 또는 정규식 우회 구멍 재발견 시 경로 해석 기반(eslint-plugin-boundaries) 전환 검토 (decisions.md)

### export 규칙
- **named export만 사용** — 정본 이름 강제, barrel 재수출·리네임 리팩토링에 유리
- `export default`는 프레임워크 예약 파일(`page.tsx`, `layout.tsx` 등)에만

## 테스트
- **단위 테스트: Vitest** (2026-08-17 결정) — 러너 통일, 추후 컴포넌트 테스트도 같은 러너 사용
- base 설정은 `@hoon/config/vitest`(`createBaseVitestConfig`) — playwright와 같은 factory-spread 패턴, 새 앱/패키지는 이걸 spread
- 테스트 파일은 소스 옆 코로케이션: `parseRecording.ts` ↔ `parseRecording.test.ts` (별도 `__tests__/`·루트 tests 트리 금지 — 소스와 함께 이동하고, 존재 검사가 sibling 체크로 끝남)
- 실행: `pnpm test` (vitest run) / `pnpm test:watch` — e2e는 별도 (`pnpm test:e2e`, Playwright)
- CI Verify 워크플로에 Test 단계 포함 (lint · type-check · test · build)

### 층별 테스트 의무 (2026-08-17 결정)
테스트 의무는 파일 개수가 아니라 **층**에 붙는다:
- **도메인 층(`features/`)·범용 층(`packages/`)의 로직 파일** → 단위 테스트 필수
  - 제외: `types.ts` · `index.ts`(barrel) · 상수 파일 · `*.worker.ts` 엔트리(로직은 분리된 순수 함수 쪽에서 테스트)
  - **작성 불가 시 `test.todo("<대상> — <왜 불가>, <작성 조건>")` 파일을 대신 둔다** — 면제를 암묵이 아닌 명시적·감사 가능한 상태로 유지 (todo는 vitest 리포트에 집계됨). 사유에는 반드시 작성 조건까지 적을 것 — 영구 면제권 방지
- **새 라우트 추가** → e2e 스모크 1개 필수 — 기준은 낮게 유지: 페이지 로드 + 핵심 요소 1개 보임 (기준을 높이면 라우트 추가가 무거워짐)
- **e2e는 소스에 코로케이션하지 않고 `apps/<앱>/e2e/`에 둔다** (2026-08-22 근거 명시) — e2e는 소스 파일을 import하지 않고 실행 중인 앱의 URL을 검사하므로, 소스가 아니라 라우트 표면과 함께 변한다. 부수 효과: 러너 상호 배제가 디렉토리로 해결됨 (Vitest=`src/` `*.test.ts`, Playwright=`e2e/` `*.spec.ts`). 파일명은 라우트 경로 인코딩(`perf-timeline.spec.ts` = `/perf/timeline`). 크로스 페이지 플로우 등장 시 `pages/`+`flows/` 분리 — decisions.md 참고
- **라우트 층(`_components`)** → 단위 테스트 의무 없음 — 테스트하고 싶은 로직이 생기면 그건 features 승격 신호 (승격하면 테스트 의무가 자동으로 따라붙음)
- 기계 검사(로직 파일 옆 `.test.ts` 존재 체크 스크립트)는 2단계 — 도입 조건은 decisions.md

## 컴포넌트 추가 (범용 UI)
- `packages/ui/src/components/` 에 추가
- Radix UI + CVA + `cn()` 조합
- `packages/ui/src/index.ts` 에 export 추가

## 유틸 추가
- `packages/utils/src/` 에 추가
- `packages/utils/src/index.ts` 에 export 추가

## 스타일링
- `cn()` 유틸로 클래스 병합 (`@hoon/utils`)
- CSS 변수: `packages/config/tailwind/index.css` 에서 관리 — 다크 기본, `data-theme="yellow|light"`는 섹션 단위 스코프
- **색은 토큰 클래스로만** (`bg-background`, `text-muted-foreground`, `text-brand` …) — hex 직접 사용 금지. 스코프 안에서 같은 클래스가 자동으로 뒤집히는 구조라 hex는 스코프를 깨뜨린다. 예외: SVG 차트 상수 파일, 장식용 gradient
- 브랜드 노랑(`brand`)은 액센트 전용(활성·불릿·선택 구간). 차트 시리즈에는 dataviz 검증 팔레트만 (apps/mum-mu-frontend/.claude/docs/design.md)

## AWS 유틸 추가
- `packages/aws/src/` 에 추가
- `packages/aws/src/index.ts` 에 export 추가
- Dockerfile `COPY packages/aws/package.json` 라인 이미 추가됨
