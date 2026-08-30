# @hoon/mum-mu-frontend

포트폴리오 메인 앱. Next.js 16 App Router + TypeScript + Tailwind CSS v4.

## 구조
```
src/
├── app/
│   ├── layout.tsx              → 루트 레이아웃 (SUIT 폰트 변수, Pretendard 링크, SiteNavigator + SiteFooter 셸)
│   ├── page.tsx                → HomePage (대문 — HomeHero·HomeIntro·HomeContact 조립)
│   ├── icon.svg                → 파비콘 (Next 규약 파일, M 마크)
│   ├── _components/            → 루트 라우트 전용 — SiteNavigator(공통 상단 바, 활성 표시)·SiteFooter·BrandMark(인라인 M 마크)
│   │                             HomeHero(표지)·HomeLogo(3D 씬 동적 로드 + 폴백 이미지)·HomeLogoScene(Three.js 돌출 M)
│   │                             HomeIntro(노랑 섹션 + 페이지 진입 카드)·HomeContact
│   ├── _constants/             → brandMark (M 마크 SVG 패스 — BrandMark·HomeLogoScene·icon.svg 공유, 3D용 홈 확대 패스)
│   ├── _fonts/                 → SUIT 라틴 서브셋 woff2 + next/font/local 정의 + LICENSE.md
│   ├── chat/                   → 채팅 페이지
│   │   ├── page.tsx            → ChatPage (서버, 얇은 진입점)
│   │   └── _components/        → ChatClient(클라이언트 경계 루트), ChatComposer, ChatMessages
│   ├── sample/                 → 샘플 페이지 (배포 확인용)
│   ├── sample/upload/          → S3 이미지 업로드 샘플 (page + _components/UploadClient)
│   ├── perf/timeline/          → Safari 타임라인 성능 분석 도구
│   │   ├── page.tsx            → TimelinePage (서버, 얇은 진입점)
│   │   ├── _components/        → TimelineClient(경계 루트, 파싱 상태) → TimelineReport(뷰포트 상태 소유·조립)
│   │   │                         TimelineTracks(공유 시간축 컨테이너: 줌·팬·브러시·크로스헤어 오버레이) + Track 차트 4종
│   │   │                         (Cpu·Memory·Density·Events), RangeStats(선택 구간 통계), NetworkWaterfall·LongTasks·Filmstrip
│   │   └── _constants/         → chartColors (dataviz 다크 검증 팔레트 + HIGHLIGHT), chartLayout (트랙 공통 viewBox·여백·좌표 변환)
│   ├── globals.css             → Tailwind 전역 스타일 (폰트 스택, 격자선·노이즈 배경, --site-nav-h)
│   ├── api/upload/presigned/   → S3 Presigned URL 발급 API (POST)
│   └── api/images/             → 업로드된 이미지 목록 API (GET)
├── features/
│   ├── chat/                   → 채팅 도메인 공유 자산 (화면 조립은 app/chat/_components가 소유)
│   │   └── useChat.ts          → 채팅 상태 훅 — 현재 mock 응답, mum-mu-backend 연결 시 교체
│   ├── timeline/               → 타임라인 분석 도메인 — parseRecording(방어적 파싱·집계),
│   │                             parse.worker(파싱 전용 워커), useTimelineRecording 훅,
│   │                             viewport(줌·팬·눈금·구간 통계 순수 함수) + useTimelineViewport 훅(뷰·선택·호버 상태)
│   └── upload/                 → S3 업로드 도메인 — useUpload 훅 (Presigned 발급 → PUT → 목록 갱신)
public/
├── brand/                      → 3D M 히어로 폴백 이미지 m-3d.webp (씬 헤드리스 캡처, 재생성 방법은 design.md) — CDN이 아닌 앱 번들
└── fonts/pretendard/           → Pretendard dynamic subset self-host (unicode-range 92분할 CSS + woff2)
e2e/                            → Playwright e2e 테스트
scripts/                        → first-load-size.mjs (라우트별 첫 로드 크기 측정, Next 16에서 제거된 빌드 출력 크기 컬럼 대체)
```
- 경로 별칭: `@/*` → `src/*`
- 도메인 로직은 `src/features/<도메인>/`, 특정 라우트 전용 파일은 해당 라우트의 `_components/`·`_constants/` 등 `_` 비공개 폴더에 코로케이션
- **컴포넌트 3층 체계·네이밍·경계 규칙**: [루트 conventions.md](../../../.claude/docs/conventions.md) 참고 — lint(`no-restricted-imports`)로 강제됨

## 주요 설정
- `next.config.ts` — `output: 'standalone'`, `@hoon/ui`, `@hoon/utils` transpile
  - `@hoon/aws`는 `transpilePackages` 불필요 — tsup으로 이미 컴파일된 `dist/` 사용
- `eslint.config.mjs` — flat config, eslint-config-next + prettier + @hoon/config/eslint rules
- `postcss.config.mjs` — Tailwind CSS v4
- Dockerfile — 루트 기준 multi-stage 빌드 (standalone 출력)
  - pruner 스테이지에서 `turbo prune @hoon/mum-mu-frontend --docker`로 의존 패키지 자동 추출 — 패키지 추가/삭제 시 Dockerfile 수정 불필요
  - 빌드는 `pnpm turbo build --filter`로 의존 순서(@hoon/aws dist/ 등) 자동 처리 (CodeArtifact 불필요)
  - base에 `libc6-compat` 필요 (turbo 바이너리가 glibc 빌드)

## 의존 패키지
- `@hoon/ui` — 공유 컴포넌트 (transpilePackages)
- `@hoon/utils` — 순수 TS 유틸 (transpilePackages)
- `@hoon/aws` — AWS SDK 유틸 (API 라우트에서 서버사이드 사용)
- `three` — 대문 3D 히어로 전용, `next/dynamic`으로 분리 로드 (첫 로드 번들 미포함)

## 스타일링
- `src/app/globals.css`에서만 `@import "tailwindcss"` 선언
- `@source "../../../../packages/ui/src"` — @hoon/ui 컴포넌트 스캔 (스타일시트 기준 상대경로)
- `@import "@hoon/config/tailwind"` — CSS 변수 (다크 기본 + `data-theme="yellow|light"` 섹션 스코프)
- **디자인 시스템·브랜드 자산·차트 팔레트**: [.claude/docs/design.md](.claude/docs/design.md) — 색은 토큰으로만, 브랜드 노랑은 강조 전용

## 개발 서버
```bash
pnpm dev  # webpack 모드 (--webpack 플래그)
```
> Turbopack은 pnpm 모노레포 환경에서 주기적으로 패닉 발생 → `next dev --webpack`으로 고정

## 빌드/린트
```bash
pnpm build      # Next.js 프로덕션 빌드
pnpm size       # 라우트별 첫 로드 JS/CSS 크기(gzip) 측정 — 빌드 후 실행
pnpm lint       # ESLint 검사
pnpm lint --fix # ESLint 자동 수정
pnpm type-check # TypeScript 타입 검사
pnpm test       # Vitest 단위 테스트 (*.test.ts 코로케이션)
pnpm test:watch # Vitest watch 모드
```

## 문서 목차
| 문서 | 설명 |
|------|------|
| [.claude/docs/stack.md](.claude/docs/stack.md) | 기술 스택, ESLint/Tailwind 주의사항 |
| [.claude/docs/infra.md](.claude/docs/infra.md) | AWS 리소스, EC2 구성, 배포 흐름 |
| [.claude/docs/design.md](.claude/docs/design.md) | mum-mu 디자인 시스템 — 토큰·폰트·브랜드 자산(M 마크·3D 히어로)·레이아웃 어휘·차트 팔레트 |
