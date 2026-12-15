/**
 * 대문에 싣는 경력·학력 데이터 — 이력서·경력기술서(2026-11-07판)에서 옮긴 것.
 * 문장·수치는 이력서와 같은 범위만 쓴다(없는 경험·수치 추가 금지). 이력서가 바뀌면 여기도 같이 고칠 것.
 * 이력서에 있어도 사이트에는 싣지 않는 것: 첫 대회 오픈 날짜 메타, 개인 프로젝트 mum-mu 항목(사이트 자체가 그 프로젝트), 퍼블리싱 팀 시기 작업.
 * 전화번호는 공개 웹에 싣지 않는다.
 */

export interface ExperienceProject {
  title: string;
  period: string;
  /** UI에서 " | "로 이어 붙인다 */
  stack: string[];
  /** 문단 배열 — 모바일에서는 문단마다 줄을 띄우고, 데스크톱에서는 한 문단으로 이어 붙인다 */
  summary: string[];
  results: string[];
}

export interface Experience {
  company: string;
  /** 회사 한 줄 설명 (계열·도메인) */
  note?: string;
  role: string;
  period: string;
  /** 고용 형태별 기간, 한 항목이 한 줄 — 경력증명서상 재직(정규직)과 계약 기간을 구분해 레퍼런스 체크 때 혼동을 막는다. 회사 줄 기간은 전체 범위 */
  employment?: string[];
  projects: ExperienceProject[];
  /** 프로젝트로 세우지 않은 나머지 이력. 배열 항목은 모바일에서 줄바꿈, 데스크톱에서 ", "로 이어 붙인다 */
  others?: (string | string[])[];
}

export const EXPERIENCES: Experience[] = [
  {
    company: "러너블",
    note: "중앙그룹 계열 러닝 플랫폼 | runable.me",
    role: "Frontend Developer",
    period: "2025.06 – 2026.10",
    employment: ["정규직 2025.06 – 2026.06", "프리랜서 계약 2026.07 – 2026.10"],
    projects: [
      {
        title: "e-pic 대회 사진 조회/다운로드 서비스 신규 구축",
        period: "2026.05 – 2026.10",
        stack: ["Next.js 14 App Router", "Turborepo", "TanStack Query"],
        summary: [
          "서비스/어드민/공용 패키지 모노레포를 구축하고, 백엔드 API를 목 서버로 먼저 만들어 백엔드와 병렬 개발해 개발 기간을 약 2주 단축했습니다.",
          "모바일 Safari에서 사진 7장부터 탭이 죽던 크래시를 실측으로 규명했습니다. 원인은 파일 용량(620KB)이 아니라 디코드 메모리(장당 97MB)와 webp 디코드 피크(2.75배)였고, 서버 이미지는 다운로드와 공유에 같이 쓰여 화질을 줄일 수 없어 화면 자리별로 리사이즈하는 Web Worker 풀을 클라이언트에 구축했습니다.",
        ],
        results: [
          "크래시 임계 7장 → 99장 이상 (실기기), 첫 대회 7,000명 규모에서 크래시 문의 2건 안팎",
          "장당 디코드 메모리 97MB → 3.2MB (97% 절감), 같은 사진 디코드 3회 → 1회, JS 힙 최대 45MB → 27MB",
          "대회당 사진 약 12.9만 장의 리사이즈 연산을 서버에서 제거, 리사이즈 인프라 추가 없이 운영",
          '브라우저마다 1장만 저장되던 다중 다운로드를 "2장 이상은 zip" 스펙으로 주요 브라우저에서 해결',
          "안드로이드 카카오톡 인앱 브라우저의 사진 저장 불가를 blob URL 미지원으로 규명, 대응안 3개(1장은 직접 URL, 여러 장은 서버 zip, 임시로 외부 브라우저 스킴)를 비용과 함께 제시",
        ],
      },
      {
        title: "러너블 서비스 / 어드민 운영",
        period: "2025.06 – 2026.10",
        stack: ["Next.js 14 App Router", "TanStack Query", "zustand", "React 18"],
        summary: [
          "대회 접수 스파이크에 대비해 캐시 경계를 설계했습니다. 공용 데이터는 fetch 캐시 + revalidateTag로 필요할 때 갱신하고, 개인화 페이지는 라우트 그룹으로 분리했습니다. 첫 래플 부하테스트(8코어 16GB 5대)에서 동시 9,000명 구간의 Next 렌더링 병목을 확인한 뒤 배포하고, 2026 JTBC 서울마라톤 본접수(3일간 2만 명 추첨) 주간에는 약관/FAQ 페이지를 static 라우트 그룹으로 분리하고 서버 로거를 최적화해 접수 기간을 운영했습니다.",
          "pm2 cluster 프로세스별 캐시 불일치는 대안 5개를 비교해 재배포로 대응하고 Redis 중앙 캐시는 재논의 조건과 함께 문서로 남겼습니다. 앱 웹뷰 안에서 열려 랜딩 무반응과 외부 사이트 로그인이 앱 안에서 일어나는 문제가 있던 광고 구좌 6곳은 네이티브 브릿지로 앱 버전에 따라 외부 브라우저에서 열도록 바꿨습니다.",
        ],
        results: [
          "국내 최대 마라톤 본접수(3일간 2만 명)와 래플을 접수 기간 장애 문의 없이 운영",
          "홈 제휴 검색광고 구좌(슬롯 4개)를 어드민에서 검색어, 매체, 노출 여부를 설정하고 광고가 없는 슬롯은 자체 스토어 상품으로 대체하는 구조로 구축, 구현 1주 + QA 1주로 산출한 일정대로 배포",
          "매거진 글 48개 등록과 수정에 배포 0, 래플은 어드민 설정만으로 오픈, 제휴 광고 변경도 어드민에서 ISR로 갱신",
          "광고 랜딩 문의 광고당 7회 이상 → 1~2회 (약 80% 감소)",
          "페이지 전환마다 나가던 사용자 정보 API 호출을 다른 사용자 데이터 혼입 없이 5분당 1회로",
          "어드민 정적 서빙으로 서버 메모리 약 1.5GB → 64MB (96%), Vite 전환으로 빌드 메모리 3.6GB → 1.05GB (71%)",
        ],
      },
    ],
  },
  {
    company: "리마커블 소프트",
    role: "프론트엔드 개발팀 대리 | 프론트 개발자 2명",
    period: "2020.11 – 2025.02",
    projects: [
      {
        title: "사내 프론트 모노레포 구축 및 운영",
        period: "2023.09 – 2025.02",
        stack: ["lerna", "yarn berry → vite", "패키지 18개"],
        summary: [
          "프로젝트마다 core 컴포넌트를 복사해 쓰며 같은 이슈를 따로 고치던 문제를 모노레포로 해결했습니다.",
          "editor, components(grid, tree, ui-base), calendar, pdf-viewer, utils 패키지로 구성하고, core 위에 vue2/vue3 어댑터를 얹어 소비 프로젝트의 Vue 버전과 무관하게 같은 인터페이스를 제공합니다.",
        ],
        results: [
          "GW노트, 차놀자, 수리과학 체험센터 3개 사내 프로젝트가 가져다 쓰는 공용 패키지로 운영, 같은 이슈의 중복 수정 제거",
          "storybook, vitest를 사내 프론트에 처음 도입해 컴포넌트 단위 검증 체계 마련",
        ],
      },
      {
        title: "블럭형 위지윅 에디터 라이브러리",
        period: "2022.01 – 2025.02",
        stack: ["TypeScript", "vite"],
        summary: [
          "오픈소스 블럭 에디터가 확장과 협업에 닫혀 있어 자체 개발했습니다. 커맨드 패턴, undo/redo, 드래그앤드랍, html/excel/한글(HWPX) 붙여넣기를 갖췄습니다.",
          "앱 내장 에디터를 라이브러리로 꺼내며 Domain / Core / Config 주입 구조로 재설계해 새 블럭 타입은 hook만 구현하면 추가되고 외부는 api 계층만 쓰도록 캡슐화했습니다.",
        ],
        results: [
          "회사가 판매 중인 노트 솔루션 Wiz NOTE의 핵심 에디터로 탑재, 강원교육정보원 GW노트 등 고객사 서비스에 적용",
        ],
      },
      {
        title: "공통 컴포넌트 설계",
        period: "2023.03 – 2025.02",
        stack: ["Nuxt 3", "TypeScript", "Vuetify", "Electron"],
        summary: [
          "사이트마다 달랐던 List/Table/Grid의 props와 emit을 ListView 하나로 통일하고, GridListView 내부 컴포넌트를 slot 주입으로, 검색 폼 조합 폭발을 Group(Composite)으로 정리했습니다.",
          "validation 로직을 페이지에서 떼어 검증 유틸 + Input/Select 어댑터로 분리하고, Electron 데스크톱 gridTable을 개발한 뒤 components-grid 패키지로 분리했습니다. (차놀자, 모노레포 components, KCC 건설자재 DB Electron)",
        ],
        results: [
          "List 계열 컴포넌트 3종의 인터페이스를 1개로 통일, 쓰는 쪽은 ListView 하나만 익히면 됨",
          "페이지마다 따로 있던 validation을 유틸 1곳으로 모아 이슈 추적 범위 축소",
        ],
      },
      {
        title: "PDF 뷰어 모바일 성능 개선",
        period: "2025.01",
        stack: ["pdf.js"],
        summary: [
          "저사양 모바일 Safari에서 열리지 않던 전자책 뷰어를 탭당 메모리 정책에 맞춰 페이지 단위 로드로 변경했습니다.",
        ],
        results: ["3G 로드 5초 이상 → 1초 이내 (80% 단축, JS 분할 + HTTP Range 병렬 다운로드)"],
      },
    ],
    others: [
      "GW노트 Nuxt 2 → Vue 3 + TypeScript 전환 (2024.04 – 05) — CDN 분리와 코드 분할로 CSR 초기 진입 3초 → 1초 (67% 단축)",
      "GW노트 프론트 개발 (2021.10 – 2023.08)",
      "아모레퍼시픽 앱투어 React Native 화면 (2023.01)",
    ],
  },
];

export interface EducationItem {
  period: string;
  name: string;
}

export const EDUCATION: EducationItem[] = [
  { period: "2012.03 – 2020.02", name: "전남대학교 시각정보디자인 학사" },
  { period: "2020.03 – 2020.08", name: "더조은 아카데미 웹 UI/UX 프론트엔드" },
  { period: "2021.04 – 2021.05", name: "이젠 아카데미 리액트" },
  { period: "2017.09 – 2017.10", name: "SBS 아카데미 Java" },
];
