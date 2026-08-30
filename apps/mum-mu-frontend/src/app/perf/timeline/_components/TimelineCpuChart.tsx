"use client";

import { useId } from "react";
import { formatInstant, type CpuSample, type TimeRange } from "@/features/timeline";
import { CHART_INK, SERIES_COLORS } from "../_constants/chartColors";
import { TRACK_PAD, TRACK_VIEW_W, timeToX } from "../_constants/chartLayout";

interface TimelineCpuChartProps {
  samples: CpuSample[];
  view: TimeRange;
  /** 툴팁 시각 표기 기준 (전체 기록 시작) */
  origin: number;
  hoverT: number | null;
}

const VIEW_H = 180;
const PAD = { top: 22, bottom: 8 };
const PLOT_H = VIEW_H - PAD.top - PAD.bottom;
const Y_TICKS = 4;

/** 보이는 구간의 샘플 + 양옆 이웃 1개씩 (선이 가장자리에서 끊기지 않게). */
const visibleSamples = <T extends { t: number }>(samples: T[], view: TimeRange): T[] => {
  let first = samples.findIndex((sample) => sample.t >= view.start);
  if (first === -1) {
    first = samples.length;
  }
  let last = first;
  while (last < samples.length && samples[last].t <= view.end) {
    last += 1;
  }
  return samples.slice(Math.max(first - 1, 0), Math.min(last + 1, samples.length));
};

/** 커서 시각에 가장 가까운 샘플 — 뷰 폭의 2% 밖이면 없음으로 (샘플 없는 구간에서 엉뚱한 값 표시 방지). */
const nearestSample = <T extends { t: number }>(
  samples: T[],
  t: number | null,
  view: TimeRange,
): T | null => {
  if (t === null || samples.length === 0) {
    return null;
  }
  let nearest = samples[0];
  for (const sample of samples) {
    if (Math.abs(sample.t - t) < Math.abs(nearest.t - t)) {
      nearest = sample;
    }
  }
  return Math.abs(nearest.t - t) <= (view.end - view.start) * 0.02 ? nearest : null;
};

/** CPU 사용률(%) 트랙 — 전체(멀티코어 합산) 영역 + 메인 스레드 라인. 시간축·크로스헤어는 부모 TimelineTracks가 담당. */
export function TimelineCpuChart({ samples, view, origin, hoverT }: TimelineCpuChartProps) {
  const clipId = useId();
  const visible = visibleSamples(samples, view);
  if (visible.length === 0) {
    return null;
  }

  const peak = visible.reduce((max, sample) => Math.max(max, sample.usage), 0);
  const yMax = Math.max(10, Math.ceil(peak / 25) * 25);
  const x = (t: number) => timeToX(t, view);
  const y = (usage: number) => PAD.top + PLOT_H - (usage / yMax) * PLOT_H;

  const toLinePath = (value: (sample: CpuSample) => number) =>
    visible
      .map(
        (sample, i) =>
          `${i === 0 ? "M" : "L"}${x(sample.t).toFixed(1)},${y(value(sample)).toFixed(1)}`,
      )
      .join(" ");

  const linePath = toLinePath((sample) => sample.usage);
  const mainLinePath = toLinePath((sample) => sample.mainThread);
  const areaPath = `${linePath} L${x(visible[visible.length - 1].t).toFixed(1)},${PAD.top + PLOT_H} L${x(visible[0].t).toFixed(1)},${PAD.top + PLOT_H} Z`;
  const hovered = nearestSample(visible, hoverT, view);

  return (
    <svg
      viewBox={`0 0 ${TRACK_VIEW_W} ${VIEW_H}`}
      className="w-full"
      role="img"
      aria-label="CPU 사용률 시계열 차트"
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
          <g key={value}>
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
              {value}%
            </text>
          </g>
        );
      })}
      <g clipPath={`url(#${clipId})`}>
        <path d={areaPath} fill={SERIES_COLORS.blue} opacity={0.12} />
        <path d={linePath} fill="none" stroke={SERIES_COLORS.blue} strokeWidth={2} />
        <path d={mainLinePath} fill="none" stroke={SERIES_COLORS.orange} strokeWidth={1.5} />
      </g>
      <g transform={`translate(${TRACK_PAD.left + 8}, ${PAD.top - 8})`} fontSize={11}>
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
          <circle
            cx={x(hovered.t)}
            cy={y(hovered.usage)}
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
              전체 {hovered.usage.toFixed(1)}% | 메인 {hovered.mainThread.toFixed(1)}% | 기타{" "}
              {hovered.otherThreads.toFixed(1)}%
            </text>
          </g>
        </g>
      ) : null}
    </svg>
  );
}

export { nearestSample, visibleSamples };
