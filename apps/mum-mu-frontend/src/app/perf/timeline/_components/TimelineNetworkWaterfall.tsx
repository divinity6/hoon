"use client";

import { useRef, useState } from "react";
import {
  formatBytes,
  formatInstant,
  formatSeconds,
  overlaps,
  type NetworkRequest,
  type NetworkSource,
  type TimeRange,
} from "@/features/timeline";
import { SERIES_COLORS } from "../_constants/chartColors";

interface TimelineNetworkWaterfallProps {
  requests: NetworkRequest[];
  range: TimeRange;
  /** 브러시 선택 또는 확대 구간 — 있으면 겹치는 요청만 표시하고 막대 축도 이 구간 기준 */
  focus: TimeRange | null;
}

const SOURCE_LABEL: Record<Exclude<NetworkSource, "network">, string> = {
  "memory-cache": "메모리 캐시",
  "disk-cache": "디스크 캐시",
  "service-worker": "서비스워커",
  unknown: "출처 미상",
};

const SOURCE_BADGE: Record<Exclude<NetworkSource, "network">, string> = {
  "memory-cache": "mem",
  "disk-cache": "disk",
  "service-worker": "sw",
  unknown: "?",
};

const SEGMENTS = [
  { key: "blocked", label: "대기(blocked)", color: SERIES_COLORS.blue },
  { key: "wait", label: "서버 응답(wait)", color: SERIES_COLORS.orange },
  { key: "receive", label: "수신(receive)", color: SERIES_COLORS.aqua },
] as const;

const TOOLTIP_WIDTH = 360;

/** URL의 마지막 경로 세그먼트(파일명)를 뽑는다 — 전체 URL은 행 hover 툴팁으로 제공. */
const displayName = (url: string): string => {
  try {
    const parsed = new URL(url);
    const segments = parsed.pathname.split("/").filter(Boolean);
    return segments[segments.length - 1] ?? parsed.hostname;
  } catch {
    return url;
  }
};

interface HoverState {
  request: NetworkRequest;
  /** 컨테이너 기준 좌표 (px) */
  x: number;
  y: number;
  /** 컨테이너 하단 근처면 커서 위로 뒤집어 표시 */
  flip: boolean;
}

/** 네트워크 요청 워터폴 — 시작 시각·소요 구간(blocked/wait/receive)을 행 단위로 표시. */
export function TimelineNetworkWaterfall({
  requests,
  range,
  focus,
}: TimelineNetworkWaterfallProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<HoverState | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const copyResetRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const copyUrl = (url: string, index: number) => {
    void navigator.clipboard.writeText(url).then(() => {
      setCopiedIndex(index);
      if (copyResetRef.current !== null) {
        clearTimeout(copyResetRef.current);
      }
      copyResetRef.current = setTimeout(() => setCopiedIndex(null), 1200);
    });
  };

  if (requests.length === 0) {
    return <p className="text-sm text-muted-foreground">네트워크 요청이 없습니다.</p>;
  }

  const shown = focus
    ? requests.filter((request) => {
        return overlaps({ start: request.start, end: request.start + request.duration }, focus);
      })
    : requests;

  // 막대 축은 전체 기록이 아닌 네트워크 활동 구간(또는 포커스 구간) 기준 — 긴 기록에서 막대가 짓눌리는 것 방지
  const netStart = focus ? focus.start : Math.min(...shown.map((request) => request.start));
  const netEnd = focus
    ? focus.end
    : Math.max(...shown.map((request) => request.start + request.duration));
  const span = Math.max(netEnd - netStart, 0.001);

  const handleRowPointer = (request: NetworkRequest) => (event: React.PointerEvent) => {
    const container = containerRef.current;
    if (container === null) {
      return;
    }
    const rect = container.getBoundingClientRect();
    // 툴팁이 컨테이너 밖으로 나가지 않게 x를 툴팁 폭 기준으로 고정
    const x = Math.min(
      Math.max(event.clientX - rect.left, 8),
      Math.max(rect.width - TOOLTIP_WIDTH - 8, 8),
    );
    setHover({
      request,
      x,
      y: event.clientY - rect.top,
      flip: event.clientY - rect.top > rect.height - 140,
    });
  };

  const hoveredTimings = hover
    ? SEGMENTS.map(
        (segment) =>
          `${segment.label.split("(")[0]} ${hover.request.timings[segment.key].toFixed(1)}ms`,
      ).join(" | ")
    : null;

  return (
    <div>
      <div className="mb-2 flex flex-wrap gap-4 text-xs text-muted-foreground">
        {SEGMENTS.map((segment) => (
          <span key={segment.key} className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: segment.color }} />
            {segment.label}
          </span>
        ))}
      </div>
      <div ref={containerRef} className="relative">
        <div
          className="max-h-96 overflow-y-auto rounded-lg border border-border"
          onPointerLeave={() => setHover(null)}
        >
          <div className="sticky top-0 z-10 flex items-center gap-3 border-b border-border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground">
            <span className="w-44 shrink-0">
              요청 {focus ? `${shown.length}/${requests.length}건 (구간)` : `${requests.length}건`}
            </span>
            <div className="flex min-w-0 flex-1 justify-between tabular-nums">
              <span>{formatInstant(netStart - range.start, span)}</span>
              <span>시작 시각 | 구간</span>
              <span>{formatInstant(netEnd - range.start, span)}</span>
            </div>
            <span className="w-16 shrink-0 text-right">소요</span>
          </div>
          {shown.length === 0 ? (
            <p className="px-3 py-4 text-xs text-muted-foreground">
              이 구간에 겹치는 요청이 없습니다.
            </p>
          ) : null}
          {shown.map((request, index) => {
            const left = Math.max(((request.start - netStart) / span) * 100, 0);
            const right = Math.min(
              ((request.start + request.duration - netStart) / span) * 100,
              100,
            );
            const width = Math.max(right - left, 0.4);
            const timingTotal = Math.max(
              request.timings.blocked + request.timings.wait + request.timings.receive,
              0.001,
            );
            return (
              <div
                key={`${request.start}-${index}`}
                onPointerEnter={handleRowPointer(request)}
                onPointerMove={handleRowPointer(request)}
                className="group flex items-center gap-3 border-b border-border px-3 py-1 text-xs last:border-b-0 hover:bg-secondary"
              >
                <span className="flex w-44 shrink-0 items-center gap-1">
                  <span
                    className={`min-w-0 truncate font-mono ${request.status >= 400 ? "text-destructive" : ""}`}
                  >
                    {displayName(request.url)}
                  </span>
                  {request.source !== "network" ? (
                    <span
                      className="shrink-0 rounded border border-border px-1 font-mono text-[10px] leading-4 text-muted-foreground"
                      title={SOURCE_LABEL[request.source]}
                    >
                      {SOURCE_BADGE[request.source]}
                    </span>
                  ) : null}
                  <button
                    type="button"
                    aria-label="URL 복사"
                    onClick={() => copyUrl(request.url, index)}
                    className={`shrink-0 cursor-pointer rounded p-0.5 text-muted-foreground transition hover:bg-border hover:text-foreground ${
                      copiedIndex === index ? "" : "opacity-0 group-hover:opacity-100"
                    }`}
                  >
                    {copiedIndex === index ? (
                      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden>
                        <path
                          d="M3 8.5 6.5 12 13 4.5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={2}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden>
                        <rect
                          x={5.5}
                          y={5.5}
                          width={8}
                          height={8}
                          rx={1.5}
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.5}
                        />
                        <path
                          d="M3.5 10.5h-1a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v1"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.5}
                        />
                      </svg>
                    )}
                  </button>
                </span>
                <div className="relative h-3.5 min-w-0 flex-1">
                  <div
                    className="absolute top-0 flex h-full overflow-hidden rounded-sm"
                    style={{ left: `${left}%`, width: `${width}%` }}
                  >
                    {SEGMENTS.map((segment) => (
                      <span
                        key={segment.key}
                        style={{
                          backgroundColor: segment.color,
                          width: `${(request.timings[segment.key] / timingTotal) * 100}%`,
                        }}
                      />
                    ))}
                  </div>
                </div>
                <span className="w-16 shrink-0 text-right tabular-nums text-muted-foreground">
                  {formatSeconds(request.duration)}
                </span>
              </div>
            );
          })}
        </div>
        {hover ? (
          <div
            className="pointer-events-none absolute z-20 rounded-lg border border-border bg-background p-3 text-xs shadow-lg"
            style={{
              left: hover.x,
              top: hover.flip ? hover.y - 10 : hover.y + 14,
              transform: hover.flip ? "translateY(-100%)" : undefined,
              width: TOOLTIP_WIDTH,
            }}
          >
            <p className="break-all font-mono font-medium">
              {hover.request.method} {hover.request.url}
            </p>
            <p className="mt-1.5 text-muted-foreground">
              status {hover.request.status} | {hover.request.mimeType || "unknown"} |{" "}
              {formatBytes(hover.request.size)}
              {hover.request.transferSize !== null
                ? ` (전송 ${formatBytes(hover.request.transferSize)})`
                : ""}
              {hover.request.source !== "network" ? ` | ${SOURCE_LABEL[hover.request.source]}` : ""}
            </p>
            <p className="text-muted-foreground">
              시작 {formatSeconds(hover.request.start - range.start)} | 소요{" "}
              {formatSeconds(hover.request.duration)}
            </p>
            <p className="mt-1 tabular-nums">{hoveredTimings}</p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
