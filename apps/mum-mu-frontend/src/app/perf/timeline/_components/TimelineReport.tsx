"use client";

import { useMemo } from "react";
import { computeRangeStats, useTimelineViewport, type TimelineAnalysis } from "@/features/timeline";
import { TimelineCpuChart } from "./TimelineCpuChart";
import { TimelineDensityChart } from "./TimelineDensityChart";
import { TimelineEventsChart } from "./TimelineEventsChart";
import { TimelineFilmstrip } from "./TimelineFilmstrip";
import { TimelineLongTasks } from "./TimelineLongTasks";
import { TimelineMemoryChart } from "./TimelineMemoryChart";
import { TimelineNetworkWaterfall } from "./TimelineNetworkWaterfall";
import { TimelineRangeStats } from "./TimelineRangeStats";
import { TimelineSummaryCards } from "./TimelineSummaryCards";
import { TimelineTrack } from "./TimelineTrack";
import { TimelineTracks } from "./TimelineTracks";

interface TimelineReportProps {
  analysis: TimelineAnalysis;
}

/**
 * 분석 결과 화면 — 공유 시간축 뷰포트(줌·브러시·호버)를 소유하고 트랙·워터폴·목록을 조립한다.
 * 파싱 상태는 TimelineClient가, 시간축 상태는 여기가 갖는다.
 */
export function TimelineReport({ analysis }: TimelineReportProps) {
  const viewport = useTimelineViewport(analysis.timeRange);
  const { view, selection, hoverT, isZoomed } = viewport;
  const origin = analysis.timeRange.start;

  // 통계 대상: 브러시 선택 > 확대된 구간 > 없음
  const statsRange = selection ?? (isZoomed ? view : null);
  const stats = useMemo(() => {
    return statsRange ? computeRangeStats(analysis, statsRange) : null;
  }, [analysis, statsRange]);

  return (
    <div className="flex flex-col gap-8">
      <TimelineSummaryCards summary={analysis.summary} />

      <TimelineTracks
        full={analysis.timeRange}
        view={view}
        selection={selection}
        hoverT={hoverT}
        isZoomed={isZoomed}
        onHover={viewport.setHoverT}
        onSelect={viewport.setSelection}
        onZoom={viewport.zoom}
        onPan={viewport.pan}
        onReset={viewport.resetView}
        onZoomToSelection={viewport.zoomToSelection}
      >
        <TimelineTrack title="CPU 사용률">
          <TimelineCpuChart samples={analysis.cpu} view={view} origin={origin} hoverT={hoverT} />
        </TimelineTrack>
        {analysis.memory.length > 0 ? (
          <TimelineTrack title="메모리">
            <TimelineMemoryChart
              samples={analysis.memory}
              view={view}
              origin={origin}
              hoverT={hoverT}
            />
          </TimelineTrack>
        ) : null}
        <TimelineTrack title="이벤트 밀도">
          <TimelineDensityChart
            events={analysis.events}
            view={view}
            origin={origin}
            hoverT={hoverT}
          />
        </TimelineTrack>
        <TimelineTrack title="이벤트 타임라인">
          <TimelineEventsChart events={analysis.events} view={view} origin={origin} />
        </TimelineTrack>
      </TimelineTracks>

      {stats && statsRange ? (
        <TimelineRangeStats
          label={selection ? "선택 구간" : "보이는 구간"}
          range={statsRange}
          origin={origin}
          stats={stats}
        />
      ) : null}

      <section>
        <h2 className="mb-3 text-base font-semibold">네트워크 워터폴</h2>
        <TimelineNetworkWaterfall
          requests={analysis.network}
          range={analysis.timeRange}
          focus={statsRange}
        />
      </section>

      <section>
        <h2 className="mb-3 text-base font-semibold">롱태스크 (상위 10)</h2>
        <TimelineLongTasks tasks={analysis.longTasks} rangeStart={origin} />
      </section>

      <section>
        <h2 className="mb-3 text-base font-semibold">필름스트립</h2>
        <TimelineFilmstrip frames={analysis.screenshots} rangeStart={origin} />
      </section>
    </div>
  );
}
