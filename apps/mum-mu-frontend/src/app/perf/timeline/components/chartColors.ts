/**
 * 차트 시리즈·잉크 색 상수 — dataviz 검증 팔레트의 1~3번 슬롯(고정 순서 배정).
 * aqua는 흰 배경 대비 3:1 미만이라 반드시 범례·직접 라벨과 함께 사용한다.
 */
export const SERIES_COLORS = {
  blue: "#2a78d6",
  orange: "#eb6834",
  aqua: "#1baf7a",
} as const;

export const CHART_INK = {
  muted: "#898781",
  grid: "#e5e5e5",
  axis: "#c3c2b7",
} as const;
