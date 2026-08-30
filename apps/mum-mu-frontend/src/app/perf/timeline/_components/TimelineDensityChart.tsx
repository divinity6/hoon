"use client";

import { useMemo } from "react";
import {
  densityBuckets,
  formatAxisTime,
  type TimeRange,
  type TimelineEvent,
} from "@/features/timeline";
import { CHART_INK, SERIES_COLORS } from "../_constants/chartColors";
import { TRACK_PAD, TRACK_PLOT_W, TRACK_VIEW_W } from "../_constants/chartLayout";

interface TimelineDensityChartProps {
  events: TimelineEvent[];
  view: TimeRange;
  origin: number;
  hoverT: number | null;
}

const VIEW_H = 130;
const PAD = { top: 22, bottom: 8 };
const PLOT_H = VIEW_H - PAD.top - PAD.bottom;
const BUCKET_COUNT = 100;

/** 스크립트·레이아웃 이벤트 발생 밀도 트랙 — 보이는 구간을 100버킷으로 재집계한 누적 막대. */
export function TimelineDensityChart({ events, view, origin, hoverT }: TimelineDensityChartProps) {
  const buckets = useMemo(() => densityBuckets(events, view, BUCKET_COUNT), [events, view]);
  const yMax = useMemo(() => {
    return Math.max(1, ...buckets.map((bucket) => bucket.script + bucket.layout));
  }, [buckets]);

  const span = Math.max(view.end - view.start, 0.001);
  const barW = TRACK_PLOT_W / BUCKET_COUNT;
  const height = (count: number) => (count / yMax) * PLOT_H;
  const hoverIndex =
    hoverT !== null && hoverT >= view.start && hoverT <= view.end
      ? Math.min(Math.floor(((hoverT - view.start) / span) * BUCKET_COUNT), BUCKET_COUNT - 1)
      : null;
  const hovered = hoverIndex !== null ? buckets[hoverIndex] : null;
  const bucketSpan = span / BUCKET_COUNT;

  return (
    <svg
      viewBox={`0 0 ${TRACK_VIEW_W} ${VIEW_H}`}
      className="w-full"
      role="img"
      aria-label="스크립트·레이아웃 이벤트 밀도 차트"
    >
      <g transform={`translate(${TRACK_PAD.left + 8}, ${PAD.top - 8})`} fontSize={11}>
        <rect x={-4} y={-8} width={8} height={8} rx={1} fill={SERIES_COLORS.blue} />
        <text x={8} y={0} fill={CHART_INK.muted}>
          스크립트
        </text>
        <rect x={56} y={-8} width={8} height={8} rx={1} fill={SERIES_COLORS.orange} />
        <text x={68} y={0} fill={CHART_INK.muted}>
          레이아웃
        </text>
      </g>
      <line
        x1={TRACK_PAD.left}
        x2={TRACK_VIEW_W - TRACK_PAD.right}
        y1={PAD.top + PLOT_H}
        y2={PAD.top + PLOT_H}
        stroke={CHART_INK.axis}
        strokeWidth={1}
      />
      <text
        x={TRACK_PAD.left - 8}
        y={PAD.top + 4}
        textAnchor="end"
        fontSize={11}
        fill={CHART_INK.muted}
      >
        {yMax}
      </text>
      {buckets.map((bucket, i) => {
        const bx = TRACK_PAD.left + i * barW;
        const scriptH = height(bucket.script);
        const layoutH = height(bucket.layout);
        const baseY = PAD.top + PLOT_H;
        return (
          <g key={i} opacity={hoverIndex === null || hoverIndex === i ? 1 : 0.6}>
            {bucket.script > 0 ? (
              <rect
                x={bx + 0.5}
                y={baseY - scriptH}
                width={Math.max(barW - 1, 1)}
                height={scriptH}
                fill={SERIES_COLORS.blue}
              />
            ) : null}
            {bucket.layout > 0 ? (
              <rect
                x={bx + 0.5}
                y={baseY - scriptH - (bucket.script > 0 ? 1 : 0) - layoutH}
                width={Math.max(barW - 1, 1)}
                height={layoutH}
                fill={SERIES_COLORS.orange}
              />
            ) : null}
          </g>
        );
      })}
      {hovered && hoverIndex !== null ? (
        <g
          transform={`translate(${Math.min(TRACK_PAD.left + hoverIndex * barW + 10, TRACK_VIEW_W - 200)}, ${PAD.top})`}
        >
          <rect width={190} height={40} rx={6} fill={CHART_INK.surface} stroke={CHART_INK.grid} />
          <text x={10} y={17} fontSize={11} fill={CHART_INK.muted}>
            {formatAxisTime(hovered.t - origin, bucketSpan)} ±
            {formatAxisTime(bucketSpan / 2, bucketSpan)}
          </text>
          <text x={10} y={32} fontSize={12} fontWeight={600} fill={CHART_INK.ink}>
            스크립트 {hovered.script} | 레이아웃 {hovered.layout}
          </text>
        </g>
      ) : null}
    </svg>
  );
}
