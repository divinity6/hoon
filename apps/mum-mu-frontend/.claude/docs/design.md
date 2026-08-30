# mum-mu-frontend 디자인 시스템 (kombiniert)

2025 포트폴리오 PDF(`~/Downloads/portfolio/portfolio_ref.pdf`, Illustrator 제작 26쪽)의 분위기·로고를 웹으로 옮긴 것 (2026-08-30).
브랜드명 **kombiniert** — 독일어 kombinieren의 과거분사(결합하다·연관시키다·결론을 도출하다).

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
| K 마크 (평면) | `src/app/_components/BrandMark.tsx` | 인라인 SVG 패스 | PDF 벡터 원본 그대로, `currentColor` |
| 파비콘 | `src/app/icon.svg` | SVG (Next 규약 파일) | 다크 라운드 사각 + 노랑 K |
| 3D K (히어로) | `public/brand/k-3d.webp` (250KB) · `k-3d.png` (1.3MB, 원본 보관) | 래스터 1600×1184 | PDF에 3D 렌더 이미지로만 존재 — SVG 불가. RGB+알파 마스크를 합성해 투명 배경 복원, `next/image priority` |
| 원본 추출물 | `~/Downloads/portfolio/export/` | svg·png | PDF에서 뽑은 원본 (리포 밖) |

- 자산은 CDN(`cdn.mum-mu.com`)이 아닌 **앱 번들**에 둔다 — `mum-mu.com`이 이미 CloudFront 뒤라 인스턴스가 반복 서빙하지 않고, 브랜드 자산은 코드와 배포 단위가 묶여야 신구 혼재가 없다. `cdn.mum-mu.com`은 사용자 업로드·가변 크기 이미지용
- `public/brand/*`는 파일명에 해시가 없어 교체 시 CloudFront 무효화 필요 (배포 파이프라인이 자동 수행). 내용이 바뀌면 파일명에 버전을 붙이는 쪽이 안전

## 레이아웃 어휘 (PDF → 웹)
| PDF | 웹 |
|-----|-----|
| 상단 메타 바 `Portfolio | (front-end developer) | (kombiniert) | 2025` + 프로젝트 페이지 `● navigator Main Introduction 001 …` | `SiteNavigator` — 좌: K 마크+kombiniert, 중: `<front-end developer>`, 우: `● navigator` + Main·(001) Chat·(002) Timeline. 활성 = `bg-secondary text-brand` + `aria-current` |
| 좌하단 `+`, 우하단 `→ →` | `SiteFooter` — `+` / `kombiniert | Jeon sehoon | 2026` / `→`(GitHub) |
| 가이드 격자선(양끝 5% + 4분할 컬럼), 노이즈 그레인 | `body::before` linear-gradient 격자(`--grid-line`), `body::after` SVG feTurbulence 데이터 URI(opacity .05) — 이미지 요청 0건 |
| 표지 (2025 Portfolio / kombiniert / ● front-end developer_Jeon sehoon / 스택 알약 태그 / 3D K) | `HomeHero` |
| 2쪽 노랑 풀배경 + 카드 4개(`<experience>` 등) | `HomeIntro` (`data-theme="yellow"`) — 카드는 chat·timeline·github 진입점 + `<kombiniert>` 마크 카드 |
| 26쪽 연락처 | `HomeContact` — E-mail·GitHub만 (전화번호는 공개 웹에 싣지 않음) |
| `〈front-end developer〉` 꺾쇠 라벨, `(001)` 괄호 넘버링 | 그대로 사용 |
| `acheivement` (PDF 오타) | 웹에서는 `achievement` |

- `--site-nav-h: 3.5rem` — 채팅처럼 뷰포트 높이를 꽉 채우는 화면은 `h-[calc(100dvh-var(--site-nav-h))]`
- 노출 라우트: `/`, `/chat`, `/perf/timeline`. `/sample`·`/sample/upload`는 배포 확인용이라 네비에서 제외 (필요 시 `NAV_ITEMS`에 추가)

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
- **Three.js 3D 히어로** — 벡터 K 패스를 `ExtrudeGeometry`로 돌출시켜 마우스 반응 조명·회전. 비용: 라이브러리 ~150KB gzip + WebGL 초기화가 대문 첫 로드에 직접 얹힘, WebGL 폴백(현재 PNG) 필요. 도입 시 `pnpm size`로 전후 비교 (roadmap 참고)
- 라이트 테마 토글 — 토큰 스코프(`data-theme="light"`)는 준비돼 있으나 토글 UI·persist는 미구현
