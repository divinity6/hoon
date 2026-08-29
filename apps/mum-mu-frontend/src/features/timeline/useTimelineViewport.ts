"use client";

import { useCallback, useMemo, useState } from "react";
import type { TimeRange } from "./types";
import { clampView, panView, zoomView } from "./viewport";

/**
 * 트랙 차트들이 공유하는 시간축 상태 — 보이는 구간(view)·브러시 선택(selection)·호버 시각(hoverT).
 * 로직은 viewport.ts 순수 함수에 두고 여기서는 상태와 액션만 묶는다.
 */
export const useTimelineViewport = (full: TimeRange) => {
  const [view, setViewState] = useState<TimeRange>(full);
  const [selection, setSelectionState] = useState<TimeRange | null>(null);
  const [hoverT, setHoverT] = useState<number | null>(null);

  const setView = useCallback(
    (next: TimeRange) => {
      setViewState(clampView(next, full));
    },
    [full],
  );

  const zoom = useCallback(
    (anchor: number, factor: number) => {
      setViewState((current) => zoomView(current, full, anchor, factor));
    },
    [full],
  );

  const pan = useCallback(
    (delta: number) => {
      setViewState((current) => panView(current, full, delta));
    },
    [full],
  );

  const resetView = useCallback(() => {
    setViewState(full);
  }, [full]);

  const setSelection = useCallback((next: TimeRange | null) => {
    if (next === null) {
      setSelectionState(null);
      return;
    }
    const start = Math.min(next.start, next.end);
    const end = Math.max(next.start, next.end);
    setSelectionState(end > start ? { start, end } : null);
  }, []);

  const zoomToSelection = useCallback(() => {
    setSelectionState((current) => {
      if (current !== null) {
        setViewState(clampView(current, full));
      }
      return null;
    });
  }, [full]);

  const isZoomed = useMemo(() => {
    return view.start !== full.start || view.end !== full.end;
  }, [view, full]);

  return {
    view,
    selection,
    hoverT,
    isZoomed,
    setView,
    zoom,
    pan,
    resetView,
    setSelection,
    zoomToSelection,
    setHoverT,
  };
};
