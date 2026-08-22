"use client";

import { useState } from "react";
import { formatAxisTime, type CpuSample } from "@/features/timeline";
import { CHART_INK, SERIES_COLORS } from "../_constants/chartColors";

interface TimelineCpuChartProps {
  samples: CpuSample[];
  range: { start: number; end: number };
}

const VIEW_W = 800;
const VIEW_H = 220;
const PAD = { top: 16, right: 12, bottom: 28, left: 44 };
const PLOT_W = VIEW_W - PAD.left - PAD.right;
const PLOT_H = VIEW_H - PAD.top - PAD.bottom;
const X_TICKS = 6;
const Y_TICKS = 4;

/** CPU 사용률(%) 시계열 — 전체(멀티코어 합산) 영역 + 메인 스레드 라인, 호버 크로스헤어 툴팁 포함. */
export function TimelineCpuChart({ samples, range }: TimelineCpuChartProps) {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  if (samples.length === 0) {
    return null;
  }

  const peak = samples.reduce((max, sample) => Math.max(max, sample.usage), 0);
  const yMax = Math.max(10, Math.ceil(peak / 25) * 25);
  const span = Math.max(range.end - range.start, 0.001);
  const x = (t: number) => PAD.left + ((t - range.start) / span) * PLOT_W;
  const y = (usage: number) => PAD.top + PLOT_H - (usage / yMax) * PLOT_H;

  const toLinePath = (value: (sample: CpuSample) => number) =>
    samples
      .map(
        (sample, i) =>
          `${i === 0 ? "M" : "L"}${x(sample.t).toFixed(1)},${y(value(sample)).toFixed(1)}`,
      )
      .join(" ");

  const linePath = toLinePath((sample) => sample.usage);
  const mainLinePath = toLinePath((sample) => sample.mainThread);
  const areaPath = `${linePath} L${x(samples[samples.length - 1].t).toFixed(1)},${PAD.top + PLOT_H} L${x(samples[0].t).toFixed(1)},${PAD.top + PLOT_H} Z`;
  const hovered = hoverIndex !== null ? samples[hoverIndex] : null;

  const handlePointerMove = (event: React.PointerEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const viewX = ((event.clientX - rect.left) / rect.width) * VIEW_W;
    const t = range.start + ((viewX - PAD.left) / PLOT_W) * span;
    let nearest = 0;
    for (let i = 1; i < samples.length; i += 1) {
      if (Math.abs(samples[i].t - t) < Math.abs(samples[nearest].t - t)) {
        nearest = i;
      }
    }
    setHoverIndex(nearest);
  };

  return (
    <svg
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      className="w-full"
      role="img"
      aria-label="CPU 사용률 시계열 차트"
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setHoverIndex(null)}
    >
      {Array.from({ length: Y_TICKS + 1 }, (_, i) => {
        const value = (yMax / Y_TICKS) * i;
        const ty = y(value);
        return (
          <g key={value}>
            <line
              x1={PAD.left}
              x2={VIEW_W - PAD.right}
              y1={ty}
              y2={ty}
              stroke={CHART_INK.grid}
              strokeWidth={1}
            />
            <text x={PAD.left - 8} y={ty + 4} textAnchor="end" fontSize={11} fill={CHART_INK.muted}>
              {value}%
            </text>
          </g>
        );
      })}
      {Array.from({ length: X_TICKS }, (_, i) => {
        const t = range.start + (span / (X_TICKS - 1)) * i;
        return (
          <text
            key={i}
            x={x(t)}
            y={VIEW_H - 8}
            textAnchor="middle"
            fontSize={11}
            fill={CHART_INK.muted}
          >
            {formatAxisTime(t)}
          </text>
        );
      })}
      <line
        x1={PAD.left}
        x2={VIEW_W - PAD.right}
        y1={PAD.top + PLOT_H}
        y2={PAD.top + PLOT_H}
        stroke={CHART_INK.axis}
        strokeWidth={1}
      />
      <path d={areaPath} fill={SERIES_COLORS.blue} opacity={0.12} />
      <path d={linePath} fill="none" stroke={SERIES_COLORS.blue} strokeWidth={2} />
      <path d={mainLinePath} fill="none" stroke={SERIES_COLORS.orange} strokeWidth={1.5} />
      <g transform={`translate(${PAD.left + 8}, ${PAD.top - 4})`} fontSize={11}>
        <circle cx={0} cy={-4} r={4} fill={SERIES_COLORS.blue} />
        <text x={8} y={0} fill={CHART_INK.muted}>
          전체(스레드 합산)
        </text>
        <circle cx={110} cy={-4} r={4} fill={SERIES_COLORS.orange} />
        <text x={118} y={0} fill={CHART_INK.muted}>
          메인 스레드
        </text>
      </g>
      {hovered ? (
        <g>
          <line
            x1={x(hovered.t)}
            x2={x(hovered.t)}
            y1={PAD.top}
            y2={PAD.top + PLOT_H}
            stroke={CHART_INK.axis}
            strokeWidth={1}
            strokeDasharray="3 3"
          />
          <circle
            cx={x(hovered.t)}
            cy={y(hovered.usage)}
            r={4}
            fill={SERIES_COLORS.blue}
            stroke="#ffffff"
            strokeWidth={2}
          />
          <g transform={`translate(${Math.min(x(hovered.t) + 10, VIEW_W - 230)}, ${PAD.top + 4})`}>
            <rect width={220} height={40} rx={6} fill="#ffffff" stroke={CHART_INK.grid} />
            <text x={10} y={17} fontSize={11} fill={CHART_INK.muted}>
              {formatAxisTime(hovered.t)}
            </text>
            <text x={10} y={32} fontSize={12} fontWeight={600} fill="#0a0a0a">
              전체 {hovered.usage.toFixed(1)}% · 메인 {hovered.mainThread.toFixed(1)}% · 기타{" "}
              {hovered.otherThreads.toFixed(1)}%
            </text>
          </g>
        </g>
      ) : null}
    </svg>
  );
}
