import { formatBytes, formatSeconds, type TimelineSummary } from "@/features/timeline";

interface TimelineSummaryCardsProps {
  summary: TimelineSummary;
}

/** 핵심 지표를 스탯 타일 그리드로 보여준다. */
export function TimelineSummaryCards({ summary }: TimelineSummaryCardsProps) {
  const tiles: Array<{ label: string; value: string; note?: string }> = [
    { label: "기록 시간", value: formatSeconds(summary.duration) },
    {
      label: "스크립트 점유",
      value: formatSeconds(summary.scriptBusyTime),
      note: `${((summary.scriptBusyTime / summary.duration) * 100).toFixed(1)}%`,
    },
    {
      label: "레이아웃/페인트 점유",
      value: formatSeconds(summary.layoutBusyTime),
      note: `${((summary.layoutBusyTime / summary.duration) * 100).toFixed(1)}%`,
    },
    {
      label: "네트워크",
      value: `${summary.networkCount}건`,
      note: `${formatBytes(summary.networkBytes)} | 캐시 ${summary.cacheHitCount}건${
        summary.cacheHitCount > 0 ? ` ${formatBytes(summary.cacheHitBytes)}` : ""
      }`,
    },
    {
      label: "CPU 평균 / 피크",
      value: `${summary.cpuAverage.toFixed(1)}% / ${summary.cpuPeak.toFixed(1)}%`,
    },
    {
      label: "느린 프레임",
      value: `${summary.slowFrameCount} / ${summary.frameCount}`,
      note: "16.7ms 예산 초과",
    },
  ];

  // memory 레코드가 없는 기록(Memory 계측 꺼짐)에서는 타일 자체를 숨긴다
  if (summary.jsHeapPeakBytes > 0) {
    tiles.push({
      label: "JS 힙 최대",
      value: formatBytes(summary.jsHeapPeakBytes),
      note: `전체 최대 ${formatBytes(summary.memoryPeakBytes)}`,
    });
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fit,minmax(9.5rem,1fr))]">
      {tiles.map((tile) => (
        <div key={tile.label} className="rounded-lg border border-border p-4">
          <p className="text-xs text-muted-foreground">{tile.label}</p>
          <p className="mt-1 text-lg font-semibold tabular-nums">{tile.value}</p>
          {tile.note ? (
            <p className="text-xs tabular-nums text-muted-foreground">{tile.note}</p>
          ) : null}
        </div>
      ))}
    </div>
  );
}
