"use client";

import { useId } from "react";
import { formatBytes, formatInstant, type MemorySample, type TimeRange } from "@/features/timeline";
import { CHART_INK, SERIES_COLORS } from "../_constants/chartColors";
import { TRACK_PAD, TRACK_VIEW_W, timeToX } from "../_constants/chartLayout";
import { nearestSample, visibleSamples } from "./TimelineCpuChart";

interface TimelineMemoryChartProps {
  samples: MemorySample[];
  view: TimeRange;
  origin: number;
  hoverT: number | null;
}

const VIEW_H = 180;
const PAD = { top: 22, bottom: 8 };
const PLOT_H = VIEW_H - PAD.top - PAD.bottom;
const Y_TICKS = 4;

/** 메모리 사용량 트랙 — 전체(카테고리 합산) 영역 + JS 힙 라인, CPU 트랙과 같은 배색·좌표계. */
export function TimelineMemoryChart({ samples, view, origin, hoverT }: TimelineMemoryChartProps) {
  const clipId = useId();
  const visible = visibleSamples(samples, view);
  if (visible.length === 0) {
    return null;
  }

  const peak = visible.reduce((max, sample) => Math.max(max, sample.totalBytes), 0);
  const yMax = Math.max(peak, 1);
  const x = (t: number) => timeToX(t, view);
  const y = (bytes: number) => PAD.top + PLOT_H - (bytes / yMax) * PLOT_H;

  const toLinePath = (value: (sample: MemorySample) => number) =>
    visible
      .map(
        (sample, i) =>
          `${i === 0 ? "M" : "L"}${x(sample.t).toFixed(1)},${y(value(sample)).toFixed(1)}`,
      )
      .join(" ");

  const totalPath = toLinePath((sample) => sample.totalBytes);
  const jsPath = toLinePath((sample) => sample.jsBytes);
  const areaPath = `${totalPath} L${x(visible[visible.length - 1].t).toFixed(1)},${PAD.top + PLOT_H} L${x(visible[0].t).toFixed(1)},${PAD.top + PLOT_H} Z`;
  const hovered = nearestSample(visible, hoverT, view);

  return (
    <svg
      viewBox={`0 0 ${TRACK_VIEW_W} ${VIEW_H}`}
      className="w-full"
      role="img"
      aria-label="메모리 사용량 시계열 차트"
    >
      <defs>
        <clipPath id={clipId}>
          <rect
            x={TRACK_PAD.left}
            y={0}
            width={TRACK_VIEW_W - TRACK_PAD.left - TRACK_PAD.right}
            height={VIEW_H}
          />
        </clipPath>
      </defs>
      {Array.from({ length: Y_TICKS + 1 }, (_, i) => {
        const value = (yMax / Y_TICKS) * i;
        const ty = y(value);
        return (
          <g key={i}>
            <line
              x1={TRACK_PAD.left}
              x2={TRACK_VIEW_W - TRACK_PAD.right}
              y1={ty}
              y2={ty}
              stroke={CHART_INK.grid}
              strokeWidth={1}
            />
            <text
              x={TRACK_PAD.left - 8}
              y={ty + 4}
              textAnchor="end"
              fontSize={11}
              fill={CHART_INK.muted}
            >
              {formatBytes(value)}
            </text>
          </g>
        );
      })}
      <g clipPath={`url(#${clipId})`}>
        <path d={areaPath} fill={SERIES_COLORS.blue} opacity={0.12} />
        <path d={totalPath} fill="none" stroke={SERIES_COLORS.blue} strokeWidth={2} />
        <path d={jsPath} fill="none" stroke={SERIES_COLORS.orange} strokeWidth={1.5} />
      </g>
      <g transform={`translate(${TRACK_PAD.left + 8}, ${PAD.top - 8})`} fontSize={11}>
        <circle cx={0} cy={-4} r={4} fill={SERIES_COLORS.blue} />
        <text x={8} y={0} fill={CHART_INK.muted}>
          전체 메모리
        </text>
        <circle cx={80} cy={-4} r={4} fill={SERIES_COLORS.orange} />
        <text x={88} y={0} fill={CHART_INK.muted}>
          JS 힙
        </text>
      </g>
      {hovered ? (
        <g>
          <circle
            cx={x(hovered.t)}
            cy={y(hovered.totalBytes)}
            r={4}
            fill={SERIES_COLORS.blue}
            stroke={CHART_INK.surface}
            strokeWidth={2}
          />
          <g
            transform={`translate(${Math.min(x(hovered.t) + 10, TRACK_VIEW_W - 230)}, ${PAD.top + 4})`}
          >
            <rect width={220} height={40} rx={6} fill={CHART_INK.surface} stroke={CHART_INK.grid} />
            <text x={10} y={17} fontSize={11} fill={CHART_INK.muted}>
              {formatInstant(hovered.t - origin, view.end - view.start)}
            </text>
            <text x={10} y={32} fontSize={12} fontWeight={600} fill={CHART_INK.ink}>
              전체 {formatBytes(hovered.totalBytes)} | JS 힙 {formatBytes(hovered.jsBytes)}
            </text>
          </g>
        </g>
      ) : null}
    </svg>
  );
}
