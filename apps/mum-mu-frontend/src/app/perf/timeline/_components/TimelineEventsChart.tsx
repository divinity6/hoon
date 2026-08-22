"use client";

import { useMemo, useState } from "react";
import { formatAxisTime, formatSeconds, type TimelineEvent } from "@/features/timeline";
import { CHART_INK, SERIES_COLORS } from "../_constants/chartColors";

interface TimelineEventsChartProps {
  events: TimelineEvent[];
  range: { start: number; end: number };
}

const VIEW_W = 800;
const PAD = { top: 8, right: 12, bottom: 24, left: 170 };
const LANE_H = 20;
const MARK_H = 10;
const X_TICKS = 6;

/** 이벤트 전체 이름 (검색·상세 표시용). */
const eventName = (event: TimelineEvent): string => {
  return event.label ? `${event.type} — ${event.label}` : event.type;
};

/**
 * 이벤트 타임라인 — eventType별 스윔레인에 발생 시각을 마크로 표시.
 * 검색으로 이름(type/label) 필터, 마크 클릭 시 상세 표시.
 * x축은 다른 차트와 같은 전체 기록 범위 공유.
 */
export function TimelineEventsChart({ events, range }: TimelineEventsChartProps) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<TimelineEvent | null>(null);

  // 레인은 전체 이벤트 기준으로 고정 (개수 내림차순) — 검색해도 레인 배치가 안 흔들리게
  const lanes = useMemo(() => {
    const counts = new Map<string, number>();
    for (const event of events) {
      counts.set(event.type, (counts.get(event.type) ?? 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([type]) => type);
  }, [events]);

  const normalized = query.trim().toLowerCase();
  const filtered = useMemo(() => {
    if (normalized === "") {
      return events;
    }
    return events.filter((event) => eventName(event).toLowerCase().includes(normalized));
  }, [events, normalized]);

  const laneCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const event of filtered) {
      counts.set(event.type, (counts.get(event.type) ?? 0) + 1);
    }
    return counts;
  }, [filtered]);

  if (events.length === 0) {
    return <p className="text-sm text-muted-foreground">이벤트가 없습니다.</p>;
  }

  const span = Math.max(range.end - range.start, 0.001);
  const plotW = VIEW_W - PAD.left - PAD.right;
  const viewH = PAD.top + lanes.length * LANE_H + PAD.bottom;
  const x = (t: number) => PAD.left + ((t - range.start) / span) * plotW;
  const laneY = new Map(lanes.map((type, i) => [type, PAD.top + i * LANE_H]));

  return (
    <div>
      <input
        type="search"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setSelected(null);
        }}
        placeholder="이벤트 이름 검색 (예: click, message, timer)"
        className="mb-3 w-full max-w-sm rounded-lg border border-border bg-background px-3 py-1.5 text-sm placeholder:text-muted-foreground focus:outline-2 focus:outline-ring"
      />
      <svg
        viewBox={`0 0 ${VIEW_W} ${viewH}`}
        className="w-full"
        role="img"
        aria-label="이벤트 타임라인 차트"
        onClick={() => setSelected(null)}
      >
        {lanes.map((type, i) => {
          const ty = PAD.top + i * LANE_H;
          const count = laneCounts.get(type) ?? 0;
          return (
            <g key={type}>
              {i % 2 === 1 ? (
                <rect
                  x={PAD.left}
                  y={ty}
                  width={plotW}
                  height={LANE_H}
                  fill={CHART_INK.grid}
                  opacity={0.35}
                />
              ) : null}
              <text
                x={PAD.left - 8}
                y={ty + LANE_H / 2 + 4}
                textAnchor="end"
                fontSize={11}
                fill={count > 0 ? CHART_INK.muted : CHART_INK.grid}
              >
                {type} ({count})
              </text>
            </g>
          );
        })}
        {Array.from({ length: X_TICKS }, (_, i) => {
          const t = range.start + (span / (X_TICKS - 1)) * i;
          return (
            <g key={i}>
              <line
                x1={x(t)}
                x2={x(t)}
                y1={PAD.top}
                y2={PAD.top + lanes.length * LANE_H}
                stroke={CHART_INK.grid}
                strokeWidth={1}
              />
              <text x={x(t)} y={viewH - 6} textAnchor="middle" fontSize={11} fill={CHART_INK.muted}>
                {formatAxisTime(t)}
              </text>
            </g>
          );
        })}
        {filtered.map((event, index) => {
          const ty = laneY.get(event.type);
          if (ty === undefined) {
            return null;
          }
          const isSelected = selected === event;
          return (
            <rect
              key={index}
              x={x(event.start)}
              y={ty + (LANE_H - MARK_H) / 2}
              width={Math.max((event.duration / span) * plotW, 2)}
              height={MARK_H}
              rx={1}
              fill={event.source === "layout" ? SERIES_COLORS.orange : SERIES_COLORS.blue}
              stroke={isSelected ? "#0a0a0a" : "none"}
              strokeWidth={isSelected ? 1.5 : 0}
              opacity={isSelected ? 1 : 0.75}
              className="cursor-pointer"
              onClick={(clickEvent) => {
                clickEvent.stopPropagation();
                setSelected(event);
              }}
            />
          );
        })}
      </svg>
      <div className="mt-2 min-h-10 text-xs">
        {selected ? (
          <div className="rounded-lg border border-border bg-secondary/50 px-3 py-2">
            <span className="font-mono font-medium">{eventName(selected)}</span>
            <span className="ml-3 text-muted-foreground">
              시작 {formatAxisTime(selected.start)} | 소요 {formatSeconds(selected.duration)} |{" "}
              {selected.source === "layout" ? "레이아웃" : "스크립트"}
            </span>
            {selected.extra ? (
              <p className="mt-1 font-mono text-muted-foreground">{selected.extra}</p>
            ) : null}
          </div>
        ) : (
          <p className="px-1 text-muted-foreground">
            {normalized === ""
              ? `전체 ${events.length}개 이벤트 | 마크를 클릭하면 상세가 표시됩니다`
              : `"${query.trim()}" 일치 ${filtered.length}개`}
          </p>
        )}
      </div>
    </div>
  );
}
