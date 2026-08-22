import {
  formatAxisTime,
  formatBytes,
  formatSeconds,
  type NetworkRequest,
} from "@/features/timeline";
import { SERIES_COLORS } from "../_constants/chartColors";

interface TimelineNetworkWaterfallProps {
  requests: NetworkRequest[];
  range: { start: number; end: number };
}

const SEGMENTS = [
  { key: "blocked", label: "대기(blocked)", color: SERIES_COLORS.blue },
  { key: "wait", label: "서버 응답(wait)", color: SERIES_COLORS.orange },
  { key: "receive", label: "수신(receive)", color: SERIES_COLORS.aqua },
] as const;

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

/** 네트워크 요청 워터폴 — 시작 시각·소요 구간(blocked/wait/receive)을 행 단위로 표시. */
export function TimelineNetworkWaterfall({ requests, range }: TimelineNetworkWaterfallProps) {
  if (requests.length === 0) {
    return <p className="text-sm text-muted-foreground">네트워크 요청이 없습니다.</p>;
  }

  // 막대 축은 전체 기록이 아닌 네트워크 활동 구간 기준 — 긴 기록에서 막대가 짓눌리는 것 방지
  const netStart = Math.min(...requests.map((request) => request.start));
  const netEnd = Math.max(...requests.map((request) => request.start + request.duration));
  const span = Math.max(netEnd - netStart, 0.001);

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
      <div className="max-h-96 overflow-y-auto rounded-lg border border-border">
        <div className="sticky top-0 z-10 flex items-center gap-3 border-b border-border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground">
          <span className="w-44 shrink-0">요청</span>
          <div className="flex min-w-0 flex-1 justify-between tabular-nums">
            <span>{formatAxisTime(netStart)}</span>
            <span>시작 시각 · 구간</span>
            <span>{formatAxisTime(netEnd)}</span>
          </div>
          <span className="w-16 shrink-0 text-right">소요</span>
        </div>
        {requests.map((request, index) => {
          const left = ((request.start - netStart) / span) * 100;
          const width = Math.max((request.duration / span) * 100, 0.4);
          const timingTotal = Math.max(
            request.timings.blocked + request.timings.wait + request.timings.receive,
            0.001,
          );
          const title = [
            `${request.method} ${request.url}`,
            `status ${request.status} · ${request.mimeType || "unknown"} · ${formatBytes(request.size)}`,
            `시작 ${formatSeconds(request.start - range.start)} · 소요 ${formatSeconds(request.duration)}`,
            `blocked ${request.timings.blocked.toFixed(1)}ms · wait ${request.timings.wait.toFixed(1)}ms · receive ${request.timings.receive.toFixed(1)}ms`,
          ].join("\n");
          return (
            <div
              key={`${request.start}-${index}`}
              title={title}
              className="flex items-center gap-3 border-b border-border px-3 py-1 text-xs last:border-b-0 hover:bg-secondary"
            >
              <span
                className={`w-44 shrink-0 truncate font-mono ${request.status >= 400 ? "text-destructive" : ""}`}
              >
                {displayName(request.url)}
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
    </div>
  );
}
