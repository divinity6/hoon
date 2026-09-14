# mum-mu-frontend 디자인 시스템 (mum-mu)

2025 포트폴리오 PDF(`design-assets/portfolio-2025/` — 원본 pdf는 git 제외, 페이지 렌더 `pages/`·추출물 `extracted/`는 커밋, Illustrator 제작 26쪽)의 분위기·로고를 웹으로 옮긴 것 (2026-08-30).
브랜드명 **mum-mu** — 도메인(mum-mu.com)과 1:1. PDF의 콘셉트 단어 kombiniert는 웹에서 쓰지 않는다 (도메인 ≠ 화면 이름이면 사용자가 혼란, 2026-08-30 결정). 연도 표기("2026 Portfolio")도 매년 갈아야 하는 부채라 뺐다.

## 원칙
- **색은 토큰으로만** — 컴포넌트에서 hex 직접 사용 금지. 테마 스코프(`data-theme`) 안에서 같은 클래스가 자동으로 뒤집히는 구조라 hex를 쓰면 스코프가 깨진다. 예외: SVG 차트 상수(`_constants/chartColors.ts`)와 장식용 radial-gradient 구슬
- **다크가 기본** — 도구 페이지(타임라인 차트)가 다크에서 잘 읽히고, PDF 표지·프로젝트 페이지가 검정 배경. 라이트/노랑은 **섹션 단위 스코프**로만 쓴다 (`<section data-theme="yellow">`)
- **액센트 1색(노랑)** — 링크 활성·불릿 점·버튼·선택 구간에만. 차트 시리즈에는 쓰지 않는다 (아래 차트 팔레트)
- 피할 것: 그라데이션 배경·글래스모피즘·큰 히어로 사진·페이지 전환 모션 — 사이트 정체성은 "실제 동작하는 도구의 작업실"

## 색 토큰 (`packages/config/tailwind/index.css`)

| 토큰 | 기본(다크) | `data-theme="yellow"` | `data-theme="light"` |
|------|-----------|----------------------|---------------------|
| background | `#111111` | `#fff780` | `#ededed` |
| foreground | `#f5f5f5` | `#1e1e1e` | `#1e1e1e` |
| primary / primary-foreground | `#fff780` / `#1e1e1e` | `#1e1e1e` / `#fff780` | `#1e1e1e` / `#fff780` |
| secondary · muted | `#1e1e1e` | `#f3ea6c` | `#e0e0e0` |
| muted-foreground | `#9a9a94` | `#5c5a2e` | `#6b6b66` |
| border · input | `#2c2c2a` | `#cfc65a` | `#cfcfcb` |
| ring | `#fff780` | `#1e1e1e` | `#1e1e1e` |
| brand / brand-foreground | `#fff780` / `#1e1e1e` (스코프 무관 고정) | | |

- `bg-brand`·`text-brand`는 테마와 무관하게 항상 노랑 — 불릿 점, 활성 네비, 로고 마크
- `bg-primary`는 스코프를 따라 뒤집힘 — 노랑 섹션 안의 카드가 검정이 되는 이유

## 타이포그래피
- **SUIT**(라틴·숫자·기호) → **Pretendard**(한글) → 시스템 순 폴백. PDF와 같은 역할 분담
- SUIT: `src/app/_fonts/SUIT-Variable.latin.woff2` — 가변 폰트를 `pyftsubset`으로 라틴 서브셋(24KB)만 남김, `next/font/local`로 preload. 원본 624KB(한글 포함)를 그대로 쓰지 않는 이유: 한글은 Pretendard가 담당
- Pretendard: `public/fonts/pretendard/` — 공식 **dynamic subset**(unicode-range 92분할, 총 3MB)을 self-host. 페이지에 쓰인 글자 범위의 파일만 내려받음. `next/font`가 unicode-range 분할을 지원하지 않아 `layout.tsx`에서 `<link rel="stylesheet">`로 수동 연결 (`no-css-tags` 규칙 disable + 사유 주석)
- 라이선스: 둘 다 SIL OFL 1.1 — `src/app/_fonts/LICENSE.md`
- 숫자는 `tabular-nums` (타임라인 통계와 동일 규칙)

## 브랜드 자산
| 자산 | 위치 | 형식 | 비고 |
|------|------|------|------|
| M 마크 (평면) | `src/app/_constants/brandMark.ts` → `_components/BrandMark.tsx` | 인라인 SVG 패스 | PDF K 마크와 같은 조형 문법(둥근 블록 + 삼각 컷 1개 + 반원 홈 2개)으로 새로 그림. 골 깊이 54·입구 30~126·하단 1/4·3/4 홈 r 3.4 (변형 3+4+4안 비교 후 확정), `currentColor` |
| 파비콘 | `src/app/icon.svg` | SVG (Next 규약 파일) | 다크 라운드 사각 + 노랑 M |
| 3D M (히어로) | `_components/HomeLogoScene.tsx` (Three.js) + 폴백 `public/brand/m-3d.webp` (10KB, 1040×770) | 실시간 3D + 래스터 폴백 | `BRAND_MARK_PATH_3D`(오목 모서리 — 골 꼭짓점·홈 — 반지름 10)를 `ExtrudeGeometry`(depth 14, bevelThickness 8 / bevelSize 4.5)로 돌출. **규칙: 오목 반지름 > bevelSize + 여유** — 베벨이 윤곽을 안쪽으로 밀 때 오목 모서리가 베벨보다 작으면 윤곽이 자기 교차해 실제 GPU에서 꼭짓점이 깨지고 홈이 뭉개진다(SwiftShader에선 안 보여서 놓쳤던 문제). 폴백은 씬을 헤드리스로 찍은 것 — 같은 host 비율이라 크로스페이드 시 위치가 맞음 |
| 참고 원본 | `design-assets/portfolio-2025/extracted/`(K 원본 svg·png), `design-assets/brand/`(m-mark.svg, 비교안 compare*.png, 3D 캡처 png) | svg·png | 제작 과정·원본 보관 — 코드 정본은 `_constants/brandMark.ts` |

- 자산은 CDN(`cdn.mum-mu.com`)이 아닌 **앱 번들**에 둔다 — `mum-mu.com`이 이미 CloudFront 뒤라 인스턴스가 반복 서빙하지 않고, 브랜드 자산은 코드와 배포 단위가 묶여야 신구 혼재가 없다. `cdn.mum-mu.com`은 사용자 업로드·가변 크기 이미지용
- `public/brand/*`는 파일명에 해시가 없어 교체 시 CloudFront 무효화 필요 (배포 파이프라인이 자동 수행). 내용이 바뀌면 파일명에 버전을 붙이는 쪽이 안전

## 레이아웃 어휘 (PDF → 웹)
| PDF | 웹 |
|-----|-----|
| 상단 메타 바 `Portfolio | (front-end developer) | (kombiniert) | 2025` + 프로젝트 페이지 `● navigator Main Introduction 001 …` | `SiteNavigator` — 좌: M 마크+mum-mu, 중: `<front-end developer>`, 우: `● navigator` + Main·(001) Timeline (프로젝트 페이지가 생기면 번호 재배열). 활성 = `bg-secondary text-brand` + `aria-current` |
| 좌하단 `+`, 우하단 `→ →` | `SiteFooter` — `+` / `mum-mu | Jeon sehoon` / `→`(GitHub) |
| 가이드 격자선(양끝 5% + 4분할 컬럼), 노이즈 그레인 | `body::before` linear-gradient 격자(`--grid-line`), `body::after` SVG feTurbulence 데이터 URI(opacity .05) — 이미지 요청 0건 |
| 표지 (2025 Portfolio / kombiniert / ● front-end developer_Jeon sehoon / 스택 알약 태그 / 3D K) | `HomeHero` — "Portfolio" / `mum-mu` / 스택 태그 / `HomeLogo`(3D) |
| 2쪽 노랑 풀배경 + 카드 4개(`<experience>` 등) | `HomeIntro` (`data-theme="yellow"`) — 카드는 timeline·github 진입점 + `<mum-mu>` 마크 카드 (chat 카드는 2026-09-05 챗봇 폐지로 삭제, 케이스 스터디 페이지가 생기면 카드 추가). PDF의 `*kombiniert` 각주는 삭제 |
| 26쪽 연락처 | `HomeContact` — E-mail·GitHub만 (전화번호는 공개 웹에 싣지 않음) |
| `〈front-end developer〉` 꺾쇠 라벨, `(001)` 괄호 넘버링 | 그대로 사용 |
| `acheivement` (PDF 오타) | 웹에서는 `achievement` |

- `--site-nav-h: 3.5rem` — 뷰포트 높이를 꽉 채우는 화면은 `h-[calc(100dvh-var(--site-nav-h))]`
- 노출 라우트: `/`, `/perf/timeline`. `/sample`·`/sample/upload`는 배포 확인용이라 네비에서 제외 (필요 시 `NAV_ITEMS`에 추가)

## 차트 팔레트 (`app/perf/timeline/_constants/chartColors.ts`)
dataviz 검증기(`validate_palette.js --mode dark --surface #111111`) 통과 값. 브랜드 노랑(`#fff780`)은 OKLCH L 0.96으로 다크 시리즈 명도 밴드(0.48~0.67) 밖 → 시리즈가 아닌 **강조(`HIGHLIGHT`)** 전용: 브러시 선택 구간·크로스헤어·선택된 이벤트 마크.

| 슬롯 | 값 | 용도 |
|------|-----|------|
| blue | `#3987e5` | CPU 전체·전체 메모리·밀도 script·blocked |
| orange | `#d95926` | 메인 스레드·JS 힙·밀도 layout·wait |
| aqua | `#199e70` | receive |
| HIGHLIGHT | `#fff780` | 선택·크로스헤어 |
| ink.muted / grid / axis | `#898781` / `#2c2c2a` / `#383835` | 라벨 / 눈금선 / 축 |
| ink.surface / ink.ink | `#1e1e1e` / `#f5f5f5` | 툴팁 배경·마커 링 / 툴팁 텍스트 |

## 보류 항목
- 라이트 테마 토글 — 로드맵에서 제외 (2026-09-05). 토큰 스코프(`data-theme="light"`)는 비용이 없어 유지하고 프로젝트 페이지의 라이트 섹션에 그대로 쓴다. 전역 토글 UI·persist가 필요해지면 다시 등록

## 3D 히어로 (`HomeLogo` + `HomeLogoScene`)
- `HomeLogo`(client): `next/dynamic({ ssr:false })`로 씬을 분리 로드 — three.js 청크 **149KB gzip**은 대문 첫 로드(`/` 153.0KB, 도입 전 151.5KB)에 포함되지 않음. 폴백 `<Image priority>`를 먼저 그리고, 이미지 `onLoad` 후 씬을 페이드인(빈 자리 방지). WebGL 컨텍스트 없음·렌더러 초기화 실패 시 이미지 유지
- `HomeLogoScene`: 환경맵·톤매핑 없이 조명만으로 PDF K 렌더의 3단(흰 하이라이트 / 노랑 중간 / 올리브 그림자) 재현 — DirectionalLight key + PointLight hotspot + rim + HemisphereLight(하늘 노랑/바닥 올리브) + AmbientLight(올리브). RoomEnvironment+ACES 조합은 노랑이 크림색으로 탈색돼 폐기
- 지오메트리 검증은 반드시 실제 GPU(Metal)로 — SwiftShader는 자기 교차 윤곽의 z-fighting을 숨긴다
- 상호작용: 포인터 위치 → 기울기 목표(±0.35/±0.25rad), 프레임마다 lerp. 화면 밖(IntersectionObserver)·탭 비활성·`prefers-reduced-motion`에서는 루프 정지(정지 시 1프레임만 렌더). DPR 상한 2, `powerPreference: low-power`
- `preserveDrawingBuffer: true`는 폴백 이미지 재생성(헤드리스 `canvas.toDataURL`)을 위한 것 — 소형 캔버스 1개라 비용 무시
- 폴백 재생성 (`design-assets/brand/m-3d.png`가 현재 캡처 원본): `pnpm build && pnpm start` → Playwright(`--use-gl=angle --use-angle=metal --ignore-gpu-blocklist`로 **실제 GPU** 사용, `reducedMotion: "reduce"`)로 `[data-testid="home-logo-scene"] canvas`를 `toDataURL` → sharp webp. `public/` 파일을 서버 실행 중에 추가하면 `next start`가 404를 내므로(공개 파일 목록을 기동 시 캐시) 서버 재시작 필요