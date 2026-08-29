"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { formatAxisTime, niceTicks, type TimeRange } from "@/features/timeline";
import { CHART_INK, SERIES_COLORS } from "../_constants/chartColors";
import {
  PLOT_FRACTION,
  TRACK_PAD,
  TRACK_VIEW_W,
  timeToPercent,
  timeToX,
} from "../_constants/chartLayout";

interface TimelineTracksProps {
  /** 전체 기록 범위 — 축 라벨은 이 시작점 기준 상대 시각 */
  full: TimeRange;
  view: TimeRange;
  selection: TimeRange | null;
  hoverT: number | null;
  isZoomed: boolean;
  onHover: (t: number | null) => void;
  onSelect: (range: TimeRange | null) => void;
  onZoom: (anchor: number, factor: number) => void;
  onPan: (deltaSeconds: number) => void;
  onReset: () => void;
  onZoomToSelection: () => void;
  children: ReactNode;
}

const AXIS_H = 26;
/** 이 픽셀 미만 이동은 드래그가 아닌 클릭으로 본다. */
const DRAG_THRESHOLD_PX = 4;
/** 휠 1틱당 줌 배율 계산 계수 — 트랙패드 핀치(작은 delta)와 마우스 휠(±100) 모두 무난한 값 */
const WHEEL_ZOOM_RATE = 0.005;

/**
 * 트랙 차트들의 공유 시간축 컨테이너 — 상단 눈금 축 + 자식 트랙 + 전 트랙 관통 크로스헤어/브러시 오버레이.
 * 상호작용 규칙(충돌 방지): 드래그 = 구간 선택, ⌘/Ctrl+휠 = 커서 기준 줌, Shift+휠·가로 휠 = 이동,
 * 더블클릭 = 전체 보기, Esc = 선택 해제. 세로 휠은 페이지 스크롤로 통과시킨다.
 */
export function TimelineTracks({
  full,
  view,
  selection,
  hoverT,
  isZoomed,
  onHover,
  onSelect,
  onZoom,
  onPan,
  onReset,
  onZoomToSelection,
  children,
}: TimelineTracksProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ startT: number; startX: number; moved: boolean } | null>(null);
  const [dragging, setDragging] = useState(false);
  const span = Math.max(view.end - view.start, 0.001);

  const timeAtClientX = (clientX: number): number | null => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) {
      return null;
    }
    const fraction = (clientX - rect.left) / rect.width;
    const plotFraction = (fraction - PLOT_FRACTION.left) / PLOT_FRACTION.width;
    if (plotFraction < 0 || plotFraction > 1) {
      return null;
    }
    return view.start + plotFraction * span;
  };

  // React의 onWheel은 passive라 preventDefault가 안 먹는다 — 네이티브 리스너로 등록
  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return undefined;
    }
    const handleWheel = (event: WheelEvent) => {
      const rect = container.getBoundingClientRect();
      const fraction = (event.clientX - rect.left) / rect.width;
      const plotFraction = (fraction - PLOT_FRACTION.left) / PLOT_FRACTION.width;
      if (event.ctrlKey || event.metaKey) {
        event.preventDefault();
        const anchor = view.start + Math.min(Math.max(plotFraction, 0), 1) * span;
        const factor = Math.min(Math.max(Math.exp(event.deltaY * WHEEL_ZOOM_RATE), 0.5), 2);
        onZoom(anchor, factor);
        return;
      }
      const horizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY);
      if (event.shiftKey || horizontal) {
        event.preventDefault();
        const deltaPx = horizontal ? event.deltaX : event.deltaY;
        const plotPx = rect.width * PLOT_FRACTION.width;
        onPan((deltaPx / plotPx) * span);
      }
    };
    container.addEventListener("wheel", handleWheel, { passive: false });
    return () => container.removeEventListener("wheel", handleWheel);
  }, [view.start, span, onZoom, onPan]);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onSelect(null);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onSelect]);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) {
      return;
    }
    const t = timeAtClientX(event.clientX);
    if (t === null) {
      return;
    }
    dragRef.current = { startT: t, startX: event.clientX, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (drag) {
      if (!drag.moved && Math.abs(event.clientX - drag.startX) < DRAG_THRESHOLD_PX) {
        return;
      }
      drag.moved = true;
      setDragging(true);
      const rect = event.currentTarget.getBoundingClientRect();
      const fraction = (event.clientX - rect.left) / rect.width;
      const plotFraction = Math.min(
        Math.max((fraction - PLOT_FRACTION.left) / PLOT_FRACTION.width, 0),
        1,
      );
      const t = view.start + plotFraction * span;
      onSelect({ start: drag.startT, end: t });
      onHover(t);
      return;
    }
    onHover(timeAtClientX(event.clientX));
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    dragRef.current = null;
    setDragging(false);
    event.currentTarget.releasePointerCapture(event.pointerId);
    // 이동 없는 클릭은 선택 해제 (이벤트 마크 클릭은 마크가 stopPropagation 없이도 자기 상태만 바꾼다)
    if (drag && !drag.moved && selection !== null) {
      onSelect(null);
    }
  };

  const relativeView = { start: view.start - full.start, end: view.end - full.start };
  const { step, ticks } = niceTicks(relativeView, 8);
  const zoomRatio = (full.end - full.start) / span;

  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <p>
          드래그 구간 선택 | ⌘/Ctrl+휠 확대 | Shift+휠 이동 | 더블클릭 전체 보기
          {isZoomed ? (
            <span className="ml-2 font-medium tabular-nums text-foreground">
              ×{zoomRatio >= 10 ? zoomRatio.toFixed(0) : zoomRatio.toFixed(1)} 확대 중
            </span>
          ) : null}
        </p>
        <div className="flex gap-2">
          {selection ? (
            <>
              <button
                type="button"
                onClick={onZoomToSelection}
                className="cursor-pointer rounded-md border border-border px-2 py-1 transition hover:bg-secondary"
              >
                선택 구간 확대
              </button>
              <button
                type="button"
                onClick={() => onSelect(null)}
                className="cursor-pointer rounded-md border border-border px-2 py-1 transition hover:bg-secondary"
              >
                선택 해제
              </button>
            </>
          ) : null}
          {isZoomed ? (
            <button
              type="button"
              onClick={onReset}
              className="cursor-pointer rounded-md border border-border px-2 py-1 transition hover:bg-secondary"
            >
              전체 보기
            </button>
          ) : null}
        </div>
      </div>
      <div
        ref={containerRef}
        className={`relative select-none ${dragging ? "cursor-col-resize" : "cursor-crosshair"}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={() => {
          if (!dragRef.current) {
            onHover(null);
          }
        }}
        onDoubleClick={onReset}
      >
        <svg
          viewBox={`0 0 ${TRACK_VIEW_W} ${AXIS_H}`}
          className="w-full"
          role="img"
          aria-label="시간축"
        >
          <text x={TRACK_PAD.left - 8} y={17} textAnchor="end" fontSize={11} fill={CHART_INK.muted}>
            {formatAxisTime(relativeView.start, step)} → {formatAxisTime(relativeView.end, step)}
          </text>
          <line
            x1={TRACK_PAD.left}
            x2={TRACK_VIEW_W - TRACK_PAD.right}
            y1={AXIS_H - 1}
            y2={AXIS_H - 1}
            stroke={CHART_INK.axis}
            strokeWidth={1}
          />
          {ticks.map((tick) => {
            const x = timeToX(tick + full.start, view);
            return (
              <g key={tick}>
                <line
                  x1={x}
                  x2={x}
                  y1={AXIS_H - 6}
                  y2={AXIS_H - 1}
                  stroke={CHART_INK.axis}
                  strokeWidth={1}
                />
                <text x={x} y={17} textAnchor="middle" fontSize={11} fill={CHART_INK.muted}>
                  {formatAxisTime(tick, step)}
                </text>
              </g>
            );
          })}
        </svg>
        <div className="flex flex-col gap-1">{children}</div>
        {selection ? (
          <div
            className="pointer-events-none absolute inset-y-0"
            style={{
              left: `${timeToPercent(Math.max(selection.start, view.start), view)}%`,
              width: `${Math.max(
                timeToPercent(Math.min(selection.end, view.end), view) -
                  timeToPercent(Math.max(selection.start, view.start), view),
                0,
              )}%`,
              backgroundColor: `${SERIES_COLORS.blue}1f`,
              borderLeft: `1px solid ${SERIES_COLORS.blue}`,
              borderRight: `1px solid ${SERIES_COLORS.blue}`,
            }}
          />
        ) : null}
        {hoverT !== null && hoverT >= view.start && hoverT <= view.end ? (
          <div
            className="pointer-events-none absolute inset-y-0 w-px border-l border-dashed"
            style={{ left: `${timeToPercent(hoverT, view)}%`, borderColor: "#0a0a0a" }}
          />
        ) : null}
      </div>
    </div>
  );
}
