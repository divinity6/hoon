import { formatBytes, formatSeconds, type NetworkRequest } from "@/features/timeline";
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

/** URL에서 표시용 짧은 경로를 뽑는다 (도메인 제외, 쿼리 제거). */
const shortPath = (url: string): string => {
  try {
    const parsed = new URL(url);
    const path = parsed.pathname === "/" ? parsed.hostname : parsed.pathname;
    return path.length > 42 ? `…${path.slice(-41)}` : path;
  } catch {
    return url.slice(0, 42);
  }
};

/** 네트워크 요청 워터폴 — 시작 시각·소요 구간(blocked/wait/receive)을 행 단위로 표시. */
export function TimelineNetworkWaterfall({ requests, range }: TimelineNetworkWaterfallProps) {
  if (requests.length === 0) {
    return <p className="text-sm text-muted-foreground">네트워크 요청이 없습니다.</p>;
  }

  const span = Math.max(range.end - range.start, 0.001);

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
        {requests.map((request, index) => {
          const left = ((request.start - range.start) / span) * 100;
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
                {shortPath(request.url)}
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
