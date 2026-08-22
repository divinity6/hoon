"use client";

import { useMemo, useState } from "react";
import { formatAxisTime, type EventBucket } from "@/features/timeline";
import { CHART_INK, SERIES_COLORS } from "../_constants/chartColors";

interface TimelineDensityChartProps {
  buckets: EventBucket[];
}

const VIEW_W = 800;
const VIEW_H = 170;
const PAD = { top: 16, right: 12, bottom: 28, left: 44 };
const PLOT_W = VIEW_W - PAD.left - PAD.right;
const PLOT_H = VIEW_H - PAD.top - PAD.bottom;

/** 스크립트·레이아웃 이벤트 발생 밀도 — 시간 버킷별 누적 막대, 호버 툴팁 포함. */
export function TimelineDensityChart({ buckets }: TimelineDensityChartProps) {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  const yMax = useMemo(() => {
    return Math.max(1, ...buckets.map((bucket) => bucket.script + bucket.layout));
  }, [buckets]);

  if (buckets.length === 0) {
    return null;
  }

  const barW = PLOT_W / buckets.length;
  const height = (count: number) => (count / yMax) * PLOT_H;
  const hovered = hoverIndex !== null ? buckets[hoverIndex] : null;

  return (
    <div>
      <div className="mb-2 flex gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span
            className="h-2.5 w-2.5 rounded-sm"
            style={{ backgroundColor: SERIES_COLORS.blue }}
          />
          스크립트
        </span>
        <span className="flex items-center gap-1.5">
          <span
            className="h-2.5 w-2.5 rounded-sm"
            style={{ backgroundColor: SERIES_COLORS.orange }}
          />
          레이아웃
        </span>
      </div>
      <svg
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        className="w-full"
        role="img"
        aria-label="스크립트·레이아웃 이벤트 밀도 차트"
        onPointerLeave={() => setHoverIndex(null)}
      >
        <line
          x1={PAD.left}
          x2={VIEW_W - PAD.right}
          y1={PAD.top + PLOT_H}
          y2={PAD.top + PLOT_H}
          stroke={CHART_INK.axis}
          strokeWidth={1}
        />
        {buckets.map((bucket, i) => {
          const bx = PAD.left + i * barW;
          const scriptH = height(bucket.script);
          const layoutH = height(bucket.layout);
          const baseY = PAD.top + PLOT_H;
          return (
            <g key={bucket.t} onPointerEnter={() => setHoverIndex(i)}>
              <rect x={bx} y={PAD.top} width={barW} height={PLOT_H} fill="transparent" />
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
                  y={baseY - scriptH - 2 - layoutH}
                  width={Math.max(barW - 1, 1)}
                  height={layoutH}
                  fill={SERIES_COLORS.orange}
                />
              ) : null}
            </g>
          );
        })}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
          const t = buckets[0].t + (buckets[buckets.length - 1].t - buckets[0].t) * ratio;
          return (
            <text
              key={ratio}
              x={PAD.left + PLOT_W * ratio}
              y={VIEW_H - 8}
              textAnchor="middle"
              fontSize={11}
              fill={CHART_INK.muted}
            >
              {formatAxisTime(t)}
            </text>
          );
        })}
        <text
          x={PAD.left - 8}
          y={PAD.top + 4}
          textAnchor="end"
          fontSize={11}
          fill={CHART_INK.muted}
        >
          {yMax}
        </text>
        {hovered ? (
          <g
            transform={`translate(${Math.min(PAD.left + (hoverIndex ?? 0) * barW + 10, VIEW_W - 190)}, ${PAD.top})`}
          >
            <rect width={180} height={40} rx={6} fill="#ffffff" stroke={CHART_INK.grid} />
            <text x={10} y={17} fontSize={11} fill={CHART_INK.muted}>
              {formatAxisTime(hovered.t)}
            </text>
            <text x={10} y={32} fontSize={12} fontWeight={600} fill="#0a0a0a">
              스크립트 {hovered.script} | 레이아웃 {hovered.layout}
            </text>
          </g>
        ) : null}
      </svg>
    </div>
  );
}
