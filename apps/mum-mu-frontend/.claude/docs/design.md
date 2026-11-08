# mum-mu-frontend 디자인 시스템 (mummu)

2025 포트폴리오 PDF(`design-assets/portfolio-2025/` — 원본 pdf는 git 제외, 페이지 렌더 `pages/`·추출물 `extracted/`는 커밋, Illustrator 제작 26쪽)의 분위기·로고를 웹으로 옮긴 것 (2026-08-30).
브랜드명 표기는 **mummu** (2026-09-05, 그 전엔 도메인과 같은 `mum-mu`) — 워드마크에서 하이픈이 긴 대시처럼 보여 두 덩어리로 갈라지고, 발음(뭄무)에도 하이픈이 없어 뺐다. 도메인·패키지명·리포 경로의 `mum-mu`는 기술 식별자라 그대로. 주소 혼동(mummu.com 타이핑) 대비는 미결 — decisions.md. PDF의 콘셉트 단어 kombiniert는 웹에서 쓰지 않는다 (도메인 ≠ 화면 이름이면 사용자가 혼란, 2026-08-30 결정). 연도 표기("2026 Portfolio")도 매년 갈아야 하는 부채라 뺐다.

## 원칙
- **색은 토큰으로만** — 컴포넌트에서 hex 직접 사용 금지. 테마 스코프(`data-theme`) 안에서 같은 클래스가 자동으로 뒤집히는 구조라 hex를 쓰면 스코프가 깨진다. 예외: SVG 차트 상수(`_constants/chartColors.ts`)와 장식용 radial-gradient 구슬
- **다크가 기본** — 도구 페이지(타임라인 차트)가 다크에서 잘 읽히고, PDF 표지·프로젝트 페이지가 검정 배경. 라이트/노랑은 **섹션 단위 스코프**로만 쓴다 (`<section data-theme="yellow">`)
- **액센트 1색(노랑)** — 링크 활성·불릿 점·버튼·선택 구간에만. 차트 시리즈에는 쓰지 않는다 (아래 차트 팔레트)
- 피할 것: 그라데이션 배경·글래스모피즘·큰 히어로 사진·페이지 전환 모션 — 사이트 정체성은 "실제 동작하는 도구의 작업실"
- **문구 (2026-09-14)**: 대문·경력의 사실과 수치는 이력서(최신판, `~/Downloads/claude`)가 단일 출처 — 없는 경험·수치를 만들지 않는다. 소개 문구처럼 사람 목소리가 필요한 문장은 사용자가 쓰고 Claude는 다듬기만 한다("~해 온 ~입니다"류 정형 문장은 AI가 쓴 것처럼 읽혀 반려됨). 언어·프레임워크 나열, "~보다"식 자기 비하 비교, 회사명 노출은 피한다. 파일 포맷은 `webp`·`jpeg`처럼 소문자로("WebP" 같은 공식 표기는 AI 문체로 읽힘). UI 값 구분자는 `|`. **가운뎃점 `·`는 어디에도 쓰지 않는다**(2026-11-08, 국어 병렬 표기 포함, 쉼표나 `/`로. 릴리즈 노트와 문서도 같음, "AI 티")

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
- SUIT: `src/app/_fonts/SUIT-Variable.latin.woff2` — 가변 폰트를 `pyftsubset`으로 라틴·숫자·기호 서브셋(23KB)만 남김, `next/font/local`로 preload. 원본 624KB(한글 포함)를 그대로 쓰지 않는 이유: 한글은 Pretendard가 담당. **재생성은 `scripts/subset-suit.sh <원본>`** (범위·명령 고정, 원본은 GitHub sun-typeface/SUIT). **화살표 블록 U+2190-2199은 일부러 제외** (2026-09-14) — SUIT는 →를 꺾쇠(>) 모양으로 디자인해 "7장 → 99장"이 "7장 > 99장"으로 읽혔음. 제외하면 Pretendard의 화살표(선 있음)로 넘어간다. SUIT에 글리프가 있으면 Pretendard보다 먼저 잡히므로, 앞으로도 모양이 어긋나는 기호는 서브셋에서 빼는 방식으로 해결
- Pretendard: `public/fonts/pretendard/` — 공식 **dynamic subset**(unicode-range 92분할, 총 3MB)을 self-host. 페이지에 쓰인 글자 범위의 파일만 내려받음. `next/font`가 unicode-range 분할을 지원하지 않아 `layout.tsx`에서 `<link rel="stylesheet">`로 수동 연결 (`no-css-tags` 규칙 disable + 사유 주석)
- 라이선스: 둘 다 SIL OFL 1.1 — `src/app/_fonts/LICENSE.md`
- **OG 이미지용 SUIT 정적 인스턴스** (`src/app/_assets/SUIT-Regular.latin.ttf`·`SUIT-ExtraBold.latin.ttf`, 각 17KB, 2026-09-14): `opengraph-image.tsx`의 Satori 렌더러는 woff2·가변 폰트를 못 읽어 wght 400·800을 정적으로 인스턴스한 순수 TTF가 필요. 생성: fontTools `instancer.instantiateVariableFont(원본, {"wght": N})` → 위 서브셋 범위로 `Subsetter` → **`flavor = None`으로 저장**(원본 flavor를 유지하면 확장자만 ttf인 woff2가 되어 빌드가 "Unsupported OpenType signature wOF2"로 실패). 브라우저에는 내려가지 않고 빌드 시 서버에서만 읽음
- 숫자는 `tabular-nums` (타임라인 통계와 동일 규칙)

## 브랜드 자산
| 자산 | 위치 | 형식 | 비고 |
|------|------|------|------|
| M 마크 (평면) | `src/app/_constants/brandMark.ts` → `_components/BrandMark.tsx` | 인라인 SVG 패스 | PDF K 마크와 같은 조형 문법(둥근 블록 + 삼각 컷 1개 + 반원 홈 2개)으로 새로 그림. **골 깊이 72·입구 30~126·골 꼭짓점 라운딩 4·하단 1/4·3/4 홈 r 7** (2026-09-05 — 08-30의 골 54·홈 3.4는 3D 히어로와 달라 보이고 평면에서 홈이 안 보여 변경. 16px 파비콘에서도 깊은 골이 M으로 더 잘 읽힘 확인), `currentColor`. 3D 패스는 홈 r 5·골 라운딩 10만 다름(곡면에서는 홈이 그림자로 더 커 보임) |
| 파비콘 | `src/app/icon.svg` | SVG (Next 규약 파일) | 다크 라운드 사각 + 노랑 M. 정적 파일이라 `BRAND_MARK_PATH` 문자열을 복사해 둔 것 — 마크를 고치면 같이 고칠 것 |
| OG 이미지 | `src/app/opengraph-image.tsx` | Next 규약(ImageResponse → 정적 PNG 1200×630, 약 38KB) | 다크 배경 + "Portfolio / mummu(SUIT 800) / ● front-end developer_Jeon sehoon / mum-mu.com" + 우측 노랑 M(`BRAND_MARK_PATH`). 텍스트는 라틴만(한글은 폰트 데이터 추가 필요). 전 라우트 공통, `layout.tsx`의 openGraph·twitter 메타와 짝. 페이지별 OG 제목은 각 page의 `openGraph.title`로 덮어씀(부모 openGraph는 통째로 상속되므로) |
| 3D M (히어로) | `_components/HomeMarkScene.tsx` (Three.js) + `_lib/inflatedShapeGeometry.ts` + 폴백 `src/app/_assets/m-3d.webp` (9.5KB, 1096×812, `HomeMarkClient`가 정적 import) | 실시간 3D + 래스터 폴백 | `BRAND_MARK_PATH_3D`(골 깊이 72, 골 라운딩 10, 홈 r 5)를 **막 부풀리기(Inflate)** 로 세운 앞면 캡 — 윤곽 안쪽에서 푸아송 방정식을 풀어 쿠션 높이를 얻는다(아래 3D 히어로 절). 2026-08-30의 `ExtrudeGeometry` 돌출+베벨은 2026-09-05 폐기: 베벨 폭이 오목 반지름에 묶여 넓은 곡면을 못 만들고, 평평한 앞면에 하이라이트가 흐르지 않아 "테두리 두른 판"으로 보였다. 폴백은 씬을 헤드리스로 찍은 것 — 같은 host 비율이라 크로스페이드 시 위치가 맞음 |
| 참고 원본 | `design-assets/portfolio-2025/extracted/`(K 원본 svg·png), `design-assets/brand/`(m-mark.svg, 비교안 compare*.png, 3D 캡처 png) | svg·png | 제작 과정·원본 보관 — 코드 정본은 `_constants/brandMark.ts` |

- 자산은 CDN(`cdn.mum-mu.com`)이 아닌 **앱 번들**에 둔다 — `mum-mu.com`이 이미 CloudFront 뒤라 인스턴스가 반복 서빙하지 않고, 브랜드 자산은 코드와 배포 단위가 묶여야 신구 혼재가 없다. `cdn.mum-mu.com`은 사용자 업로드·가변 크기 이미지용
- **`public/` vs 정적 import 기준 (2026-09-05 결정)** — 외부가 고정 URL로 불러야 하는 자산(`icon.svg`·`robots`·OG 이미지, CSS가 경로로 참조하는 Pretendard 분할 폰트)만 `public/`에 두고, 컴포넌트가 소유하는 자산(히어로 폴백 이미지)은 `src/app/_assets/`에서 import한다. import한 파일은 `/_next/static/media/<이름>.<내용해시>.webp`로 나가며 `Cache-Control: max-age=31536000, immutable`(최적화 라우트 결과는 10년)을 받아 내용이 바뀌면 파일명이 바뀌고, 브라우저·Next 이미지 최적화 캐시(Next 16 기본 TTL 4시간)·CloudFront가 자동 무효화된다. `public/` 파일은 `max-age=0, must-revalidate`라 방문마다 재검증 요청이 오리진까지 갈 수 있고, 교체 시 무효화를 사람이 책임져야 한다 — 폴백 webp를 `public/brand/`에 두었다가 교체 후 옛 이미지가 세 캐시 계층에 남는 문제를 실제로 겪고 바꾼 규칙. 번들 영향은 URL·크기 메타데이터뿐(`/` 첫 로드 153.0→153.4KB)

## 레이아웃 어휘 (PDF → 웹)
| PDF | 웹 |
|-----|-----|
| 상단 메타 바 `Portfolio | (front-end developer) | (kombiniert) | 2025` + 프로젝트 페이지 `● navigator Main Introduction 001 …` | `SiteNavigatorClient` — 좌: M 마크+mummu, 중: `<front-end developer>`, 우: `● navigator` + Main·Performance(→ `/perf/timeline`, 2026-09-14 "Timeline"은 모호해 개명). PDF의 `(001)` 넘버링은 2026-09-05 제거(항목이 적어 불필요). 활성 = `bg-secondary text-brand` + `aria-current` |
| 좌하단 `+`, 우하단 `→ →` | `SiteFooter` — `+` / `mummu | Jeon sehoon` / `→`(GitHub) |
| 가이드 격자선(양끝 5% + 4분할 컬럼), 노이즈 그레인 | `body::before` linear-gradient 격자(`--grid-line`), `body::after` SVG feTurbulence 데이터 URI(opacity .05) — 이미지 요청 0건 |
| 표지 (2025 Portfolio / kombiniert / ● front-end developer_Jeon sehoon / 스택 알약 태그 / 3D K) | `HomeHero` — "Portfolio" / `mummu` / `HomeMarkClient`(3D). PDF의 스택 알약 태그는 2026-09-05 제거 — 6년차에게 언어·프레임워크 나열은 정보가 없고 키워드 이력서처럼 읽힘. 스택은 예정된 Tech-Stack 섹션에서 연차·맥락과 함께 |
| 2쪽 노랑 풀배경 + 카드 4개(`<experience>` 등) | `HomeIntro` (`data-theme="yellow"`) — 카드는 performance(→ `/perf/timeline`)·github 진입점 + `<mummu>` 마크 카드 (chat 카드는 2026-09-05 챗봇 폐지로 삭제, 케이스 스터디 페이지가 생기면 카드 추가). PDF의 `*kombiniert` 각주는 삭제 |
| 2쪽 소개 문구 ("일관된 사용자 경험…") | `HomeIntro` 문구는 PDF가 아닌 이력서(2026-09-13판) 기준으로 사용자가 직접 씀 (2026-09-14) — "서비스를 구축하는 일만큼, 팀 전체에 도움이 되는 구조를 만드는 일을 좋아합니다." + 1인 프론트 경험 문단(스파이크 캐시·사진 서비스 오픈·Safari 크래시 메모리 실측). PDF 원문은 일반론이라 교체 |
| 3쪽 프로필·Education·Work experience 타임라인 | `HomeExperience` (2026-09-14) — 데이터는 `_constants/profile.ts`(이력서에서 옮김, 문장·수치는 이력서 범위만). 회사(기간·역할) / 프로젝트(제목·기간 \| 스택·요약·성과 불릿) 2컬럼, 학력은 하단 리스트. 프로젝트 항목이 향후 케이스 스터디 페이지의 진입점이 됨 |
| 4쪽 background·Tech-Stack 아이콘·Lecture | 웹에서는 **별도 섹션 없음** — 스택은 프로젝트마다 기간 옆에 텍스트로(맥락과 함께), background 문단·강의 목록은 싣지 않음 (연차에 맞지 않음, 2026-09-05·14 결정) |
| 26쪽 연락처 | `HomeContact` — E-mail·GitHub만 (전화번호는 공개 웹에 싣지 않음) |
| `〈front-end developer〉` 꺾쇠 라벨, `(001)` 괄호 넘버링 | 꺾쇠 라벨은 그대로. 괄호 넘버링은 네비에서 제거(2026-09-05) — 프로젝트 페이지 제목 등 다른 자리에서는 쓸 수 있음 |
| `acheivement` (PDF 오타) | 웹에서는 `achievement` |

- `--site-nav-h: 3.5rem` — 뷰포트 높이를 꽉 채우는 화면은 `h-[calc(100dvh-var(--site-nav-h))]`
- 노출 라우트: `/`(Main), `/perf/timeline`(Performance). `/sample`·`/sample/upload`는 배포 확인용이라 네비에서 제외 (필요 시 `NAV_ITEMS`에 추가)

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

## 3D 히어로 (`HomeMarkClient` + `HomeMarkScene`)
- `HomeMarkClient`(서버 `HomeHero`가 import하는 클라이언트 경계): `next/dynamic({ ssr:false })`로 씬을 분리 로드 — three.js 청크 **149KB gzip**은 대문 첫 로드(`/` 153.4KB, 도입 전 151.5KB)에 포함되지 않음. 폴백 `<Image priority>`를 먼저 그리고, 이미지 `onLoad` 후 씬을 페이드인(빈 자리 방지). WebGL 컨텍스트 없음·렌더러 초기화 실패 시 이미지 유지. WebGL 판정은 `useSyncExternalStore`(서버 스냅샷 true)로 — 초기 상태에서 `window`를 보면 서버("loading")와 클라이언트("fallback") 첫 마크업이 달라 hydration 불일치(React #418)가 났음. effect에서 setState하는 방식은 `react-hooks/set-state-in-effect` 규칙에 걸려 제외 (2026-09-05 수정)
- **지오메트리 = 막 부풀리기** (`_lib/inflatedShapeGeometry.ts`, 2026-09-05): 바운딩 박스 격자(간격 1, 정점 약 1만8천)에서 윤곽 안쪽에 ∇²u = −1, 윤곽 위 u = 0 인 푸아송 방정식을 SOR로 풀고(220회, 경계는 격자 계단이 아닌 윤곽·격자선 실제 교차점 — Shortley–Weller), √(8u)/rimRadius(70)를 타원 1/4 프로파일 3/4 + 선형 1/4에 태워 높이(최대 17)로 쓴다. 윤곽 밖 정점은 가장 가까운 윤곽점에 붙여 실루엣이 패스를 그대로 따르고, 세 꼭짓점이 전부 바깥인 삼각형은 버려 골·홈을 가로지르지 않는다. 뒷면은 기울기 ±0.35rad에서 보이지 않아 앞면 캡만 만든다
  - 거리장(SDF) 높이는 가장 가까운 가장자리가 바뀌는 중심선에서 꺾여 보석처럼 능선이 생김 → 푸아송으로 교체. 격자 계단 경계는 대각선 팔 가장자리에 톱니를 만듦 → Shortley–Weller로 해소. 순수 타원 프로파일은 t > 0.7부터 평평해 넓은 몸통이 판처럼 보임 → 선형 1/4 혼합
  - 생성 비용: 메인 스레드에서 1회 약 120~230ms (M1, 동적 로드 이후 실행이라 첫 로드와 무관). 더 줄여야 하면 워커로 옮기거나 격자 간격을 키운다
  - 3D 전용 패스는 골 깊이 72(평면 54)·홈 r 5(평면 3.4, PDF 3D K 실측 ≈ 4.3). 격자 간격보다 큰 오목 반지름이면 제한 없음
- `HomeMarkScene` 조명: 환경맵·톤매핑 없이 조명만으로 PDF K 렌더의 3단(흰 하이라이트 / 노랑 중간 / 올리브 그림자) 재현 — DirectionalLight key(좌상) + PointLight hotspot(곡면을 따라 늘어지는 하이라이트) + rim + HemisphereLight(하늘 노랑/바닥 올리브) + AmbientLight(올리브). 재질 roughness 0.42 / clearcoat 0.8 / clearcoatRoughness 0.45. RoomEnvironment+ACES 조합은 노랑이 크림색으로 탈색돼 폐기
- 구도: 히어로 그리드 1fr:1fr, 우측 컬럼 `max-w` 없이 꽉 채우고 마크는 캔버스 폭의 87% — PDF 표지의 K가 페이지 폭 약 37%를 차지하고 우측 가이드에 걸리는 비율
- 렌더 검증은 반드시 실제 GPU(Metal)로 — SwiftShader는 자기 교차 윤곽의 z-fighting 등을 숨긴다
- 상호작용: 포인터 위치 → 기울기 목표(±0.35/±0.25rad), 프레임마다 lerp. 화면 밖(IntersectionObserver)·탭 비활성·`prefers-reduced-motion`에서는 루프 정지(정지 시 1프레임만 렌더). DPR 상한 2, `powerPreference: low-power`
- `preserveDrawingBuffer: true`는 폴백 이미지 재생성(헤드리스 `canvas.toDataURL`)을 위한 것 — 소형 캔버스 1개라 비용 무시
- 폴백 재생성 (`design-assets/brand/m-3d.png`가 현재 캡처 원본): `pnpm build && pnpm exec next start -p <포트>`(3000을 dev 서버가 쓰고 있으면 다른 포트) → Playwright(`--use-gl=angle --use-angle=metal --ignore-gpu-blocklist`로 **실제 GPU** 사용, `reducedMotion: "reduce"`, 뷰포트 1440×900·DPR 2)로 `[data-testid="home-mark-scene"] canvas`를 `toDataURL` → sharp webp(quality 82)로 `src/app/_assets/m-3d.webp`에 덮어쓰기. 파일명은 그대로 두면 된다(빌드가 내용 해시를 붙임). sharp는 앱 의존성이 아니라 pnpm 스토어(`node_modules/.pnpm/sharp@*`)의 것을 절대 경로로 require