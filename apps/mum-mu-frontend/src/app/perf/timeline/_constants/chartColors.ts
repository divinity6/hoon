/**
 * 차트 시리즈·잉크 색 상수 — dataviz 검증 팔레트의 다크 모드 1~3번 슬롯(고정 순서 배정).
 * 배경 #111 기준 명도 밴드·CVD 분리·3:1 대비 검증 통과 (2026-08-30).
 * 브랜드 노랑은 명도가 밴드(L 0.48~0.67) 밖이라 시리즈가 아닌 강조(선택 구간·크로스헤어) 전용.
 */
export const SERIES_COLORS = {
  blue: "#3987e5",
  orange: "#d95926",
  aqua: "#199e70",
} as const;

/** 선택 구간·크로스헤어·선택 마크 — 데이터 시리즈와 겹치지 않는 브랜드 액센트. */
export const HIGHLIGHT = "#fff780";

export const CHART_INK = {
  /** 축 라벨·범례 텍스트 */
  muted: "#898781",
  /** 눈금선 (hairline) */
  grid: "#2c2c2a",
  /** 기준선·축 */
  axis: "#383835",
  /** 툴팁 배경·마커 링 — 차트 표면(카드) 색 */
  surface: "#1e1e1e",
  /** 툴팁 본문 텍스트 */
  ink: "#f5f5f5",
} as const;
