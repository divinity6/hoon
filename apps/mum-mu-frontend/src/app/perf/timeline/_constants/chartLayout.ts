import type { TimeRange } from "@/features/timeline";

/**
 * 트랙 차트(CPU·메모리·밀도·이벤트)가 공유하는 좌표계.
 * 모든 트랙이 같은 viewBox 폭·좌우 여백을 쓰므로 부모 컨테이너의 % 좌표와 SVG 좌표가 1:1로 대응한다 —
 * 크로스헤어·브러시 선택을 HTML 오버레이 하나로 전 트랙에 관통시키는 근거.
 */
export const TRACK_VIEW_W = 800;
export const TRACK_PAD = { left: 150, right: 12 } as const;
export const TRACK_PLOT_W = TRACK_VIEW_W - TRACK_PAD.left - TRACK_PAD.right;

/** 컨테이너 폭 대비 플롯 영역의 비율 (오버레이 % 좌표용). */
export const PLOT_FRACTION = {
  left: TRACK_PAD.left / TRACK_VIEW_W,
  width: TRACK_PLOT_W / TRACK_VIEW_W,
} as const;

/** 뷰포트 기준 시각 → SVG x 좌표. */
export const timeToX = (t: number, view: TimeRange): number => {
  const span = Math.max(view.end - view.start, 0.001);
  return TRACK_PAD.left + ((t - view.start) / span) * TRACK_PLOT_W;
};

/** 뷰포트 기준 시각 → 컨테이너 폭 대비 % (오버레이 위치용). */
export const timeToPercent = (t: number, view: TimeRange): number => {
  const span = Math.max(view.end - view.start, 0.001);
  return (PLOT_FRACTION.left + ((t - view.start) / span) * PLOT_FRACTION.width) * 100;
};
