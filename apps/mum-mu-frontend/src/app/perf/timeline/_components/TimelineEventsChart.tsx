"use client";

import { useId, useMemo, useState } from "react";
import {
  formatInstant,
  formatSeconds,
  overlaps,
  type TimeRange,
  type TimelineEvent,
} from "@/features/timeline";
import { CHART_INK, HIGHLIGHT, SERIES_COLORS } from "../_constants/chartColors";
import { TRACK_PAD, TRACK_PLOT_W, TRACK_VIEW_W, timeToX } from "../_constants/chartLayout";

interface TimelineEventsChartProps {
  events: TimelineEvent[];
  view: TimeRange;
  origin: number;
}

const PAD = { top: 22, bottom: 8 };
const LANE_H = 20;
const MARK_H = 10;

/** 이벤트 전체 이름 (검색·상세 표시용). */
const eventName = (event: TimelineEvent): string => {
  return event.label ? `${event.type} — ${event.label}` : event.type;
};

/**
 * 이벤트 타임라인 트랙 — eventType별 스윔레인에 발생 구간을 마크로 표시.
 * 검색으로 이름(type/label) 필터, 마크 클릭 시 상세 표시. 보이는 구간 안의 마크만 그린다.
 */
export function TimelineEventsChart({ events, view, origin }: TimelineEventsChartProps) {
  const clipId = useId();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<TimelineEvent | null>(null);

  // 레인은 전체 이벤트 기준으로 고정 (개수 내림차순) — 검색·줌해도 레인 배치가 안 흔들리게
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

  const visible = useMemo(() => {
    return filtered.filter((event) => {
      return overlaps({ start: event.start, end: event.start + event.duration }, view);
    });
  }, [filtered, view]);

  const laneCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const event of visible) {
      counts.set(event.type, (counts.get(event.type) ?? 0) + 1);
    }
    return counts;
  }, [visible]);

  if (events.length === 0) {
    return <p className="text-sm text-muted-foreground">이벤트가 없습니다.</p>;
  }

  const span = Math.max(view.end - view.start, 0.001);
  const viewH = PAD.top + lanes.length * LANE_H + PAD.bottom;
  const laneY = new Map(lanes.map((type, i) => [type, PAD.top + i * LANE_H]));

  return (
    <div>
      <svg
        viewBox={`0 0 ${TRACK_VIEW_W} ${viewH}`}
        className="w-full"
        role="img"
        aria-label="이벤트 타임라인 차트"
      >
        <defs>
          <clipPath id={clipId}>
            <rect x={TRACK_PAD.left} y={0} width={TRACK_PLOT_W} height={viewH} />
          </clipPath>
        </defs>
        {lanes.map((type, i) => {
          const ty = PAD.top + i * LANE_H;
          const count = laneCounts.get(type) ?? 0;
          return (
            <g key={type}>
              {i % 2 === 1 ? (
                <rect
                  x={TRACK_PAD.left}
                  y={ty}
                  width={TRACK_PLOT_W}
                  height={LANE_H}
                  fill={CHART_INK.grid}
                  opacity={0.35}
                />
              ) : null}
              <text
                x={TRACK_PAD.left - 8}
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
        <g clipPath={`url(#${clipId})`}>
          {visible.map((event, index) => {
            const ty = laneY.get(event.type);
            if (ty === undefined) {
              return null;
            }
            const isSelected = selected === event;
            return (
              <rect
                key={index}
                x={timeToX(event.start, view)}
                y={ty + (LANE_H - MARK_H) / 2}
                width={Math.max((event.duration / span) * TRACK_PLOT_W, 2)}
                height={MARK_H}
                rx={1}
                fill={event.source === "layout" ? SERIES_COLORS.orange : SERIES_COLORS.blue}
                stroke={isSelected ? HIGHLIGHT : "none"}
                strokeWidth={isSelected ? 1.5 : 0}
                opacity={isSelected ? 1 : 0.75}
                className="cursor-pointer"
                onClick={() => setSelected(event)}
              />
            );
          })}
        </g>
      </svg>
      <div className="mt-2 flex flex-col gap-2 text-xs sm:flex-row sm:items-start">
        <input
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setSelected(null);
          }}
          onPointerDown={(event) => event.stopPropagation()}
          placeholder="이벤트 이름 검색 (예: click, message, timer)"
          className="w-full max-w-xs shrink-0 rounded-lg border border-border bg-background px-3 py-1.5 text-sm placeholder:text-muted-foreground focus:outline-2 focus:outline-ring"
        />
        <div className="min-h-9 min-w-0 flex-1">
          {selected ? (
            <div className="rounded-lg border border-border bg-secondary/50 px-3 py-2">
              <span className="font-mono font-medium">{eventName(selected)}</span>
              <span className="ml-3 text-muted-foreground">
                시작 {formatInstant(selected.start - origin, span)} | 소요{" "}
                {formatSeconds(selected.duration)} |{" "}
                {selected.source === "layout" ? "레이아웃" : "스크립트"}
              </span>
              {selected.extra ? (
                <p className="mt-1 font-mono text-muted-foreground">{selected.extra}</p>
              ) : null}
            </div>
          ) : (
            <p className="px-1 py-2 text-muted-foreground">
              {normalized === ""
                ? `전체 ${events.length}개 이벤트${visible.length !== events.length ? ` 중 ${visible.length}개 표시` : ""} | 마크를 클릭하면 상세가 표시됩니다`
                : `"${query.trim()}" 일치 ${filtered.length}개${visible.length !== filtered.length ? ` 중 ${visible.length}개 표시` : ""}`}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
