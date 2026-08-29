import {
  formatBytes,
  formatInstant,
  formatSeconds,
  type RangeStats,
  type TimeRange,
} from "@/features/timeline";

interface TimelineRangeStatsProps {
  label: string;
  range: TimeRange;
  origin: number;
  stats: RangeStats;
}

const percent = (value: number | null): string => (value === null ? "—" : `${value.toFixed(1)}%`);

/** 브러시 선택(또는 확대된 구간)의 지표 스트립 — "클릭→준비 완료 1.8s" 같은 구간 측정용. */
export function TimelineRangeStats({ label, range, origin, stats }: TimelineRangeStatsProps) {
  const items: Array<{ label: string; value: string; note?: string }> = [
    {
      label,
      value: formatSeconds(stats.duration),
      note: `${formatInstant(range.start - origin, stats.duration)} → ${formatInstant(range.end - origin, stats.duration)}`,
    },
    {
      label: "CPU 평균 / 피크",
      value: `${percent(stats.cpuAverage)} / ${percent(stats.cpuPeak)}`,
      note: `메인 평균 ${percent(stats.mainThreadAverage)}`,
    },
    {
      label: "스크립트 점유",
      value: formatSeconds(stats.scriptBusyTime),
      note:
        stats.duration > 0
          ? `${((stats.scriptBusyTime / stats.duration) * 100).toFixed(1)}%`
          : undefined,
    },
    {
      label: "이벤트",
      value: `${stats.scriptEventCount + stats.layoutEventCount}`,
      note: `스크립트 ${stats.scriptEventCount} | 레이아웃 ${stats.layoutEventCount}`,
    },
    { label: "롱태스크", value: `${stats.longTaskCount}`, note: "50ms 초과" },
    {
      label: "네트워크",
      value: `${stats.networkCount}건`,
      note: formatBytes(stats.networkBytes),
    },
  ];
  if (stats.memoryPeakBytes !== null) {
    items.push({
      label: "메모리 피크",
      value: formatBytes(stats.memoryPeakBytes),
      note:
        stats.jsHeapPeakBytes !== null ? `JS 힙 ${formatBytes(stats.jsHeapPeakBytes)}` : undefined,
    });
  }

  return (
    <div className="flex flex-wrap gap-x-6 gap-y-3 rounded-lg border border-border bg-secondary/40 px-4 py-3">
      {items.map((item) => (
        <div key={item.label} className="min-w-28">
          <p className="text-xs text-muted-foreground">{item.label}</p>
          <p className="text-sm font-semibold tabular-nums">{item.value}</p>
          {item.note ? (
            <p className="text-xs tabular-nums text-muted-foreground">{item.note}</p>
          ) : null}
        </div>
      ))}
    </div>
  );
}
