"use client";

import { useState } from "react";
import { formatAxisTime, formatBytes, type MemorySample } from "@/features/timeline";
import { CHART_INK, SERIES_COLORS } from "../_constants/chartColors";

interface TimelineMemoryChartProps {
  samples: MemorySample[];
  range: { start: number; end: number };
}

const VIEW_W = 800;
const VIEW_H = 220;
const PAD = { top: 16, right: 12, bottom: 28, left: 56 };
const PLOT_W = VIEW_W - PAD.left - PAD.right;
const PLOT_H = VIEW_H - PAD.top - PAD.bottom;
const X_TICKS = 6;
const Y_TICKS = 4;

/** 메모리 사용량 시계열 — 전체(카테고리 합산) 영역 + JS 힙 라인, CPU 차트와 같은 시리즈 배색. */
export function TimelineMemoryChart({ samples, range }: TimelineMemoryChartProps) {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  if (samples.length === 0) {
    return null;
  }

  const peak = samples.reduce((max, sample) => Math.max(max, sample.totalBytes), 0);
  const yMax = Math.max(peak, 1);
  const span = Math.max(range.end - range.start, 0.001);
  const x = (t: number) => PAD.left + ((t - range.start) / span) * PLOT_W;
  const y = (bytes: number) => PAD.top + PLOT_H - (bytes / yMax) * PLOT_H;

  const toLinePath = (value: (sample: MemorySample) => number) =>
    samples
      .map(
        (sample, i) =>
          `${i === 0 ? "M" : "L"}${x(sample.t).toFixed(1)},${y(value(sample)).toFixed(1)}`,
      )
      .join(" ");

  const totalPath = toLinePath((sample) => sample.totalBytes);
  const jsPath = toLinePath((sample) => sample.jsBytes);
  const areaPath = `${totalPath} L${x(samples[samples.length - 1].t).toFixed(1)},${PAD.top + PLOT_H} L${x(samples[0].t).toFixed(1)},${PAD.top + PLOT_H} Z`;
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
      aria-label="메모리 사용량 시계열 차트"
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setHoverIndex(null)}
    >
      {Array.from({ length: Y_TICKS + 1 }, (_, i) => {
        const value = (yMax / Y_TICKS) * i;
        const ty = y(value);
        return (
          <g key={i}>
            <line
              x1={PAD.left}
              x2={VIEW_W - PAD.right}
              y1={ty}
              y2={ty}
              stroke={CHART_INK.grid}
              strokeWidth={1}
            />
            <text x={PAD.left - 8} y={ty + 4} textAnchor="end" fontSize={11} fill={CHART_INK.muted}>
              {formatBytes(value)}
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
      <path d={totalPath} fill="none" stroke={SERIES_COLORS.blue} strokeWidth={2} />
      <path d={jsPath} fill="none" stroke={SERIES_COLORS.orange} strokeWidth={1.5} />
      <g transform={`translate(${PAD.left + 8}, ${PAD.top - 4})`} fontSize={11}>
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
            cy={y(hovered.totalBytes)}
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
              전체 {formatBytes(hovered.totalBytes)} · JS 힙 {formatBytes(hovered.jsBytes)}
            </text>
          </g>
        </g>
      ) : null}
    </svg>
  );
}
