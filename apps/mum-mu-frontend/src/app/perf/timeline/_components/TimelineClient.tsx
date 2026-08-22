"use client";

import { formatSeconds, useTimelineRecording } from "@/features/timeline";
import { TimelineCpuChart } from "./TimelineCpuChart";
import { TimelineDensityChart } from "./TimelineDensityChart";
import { TimelineDropzone } from "./TimelineDropzone";
import { TimelineEventsChart } from "./TimelineEventsChart";
import { TimelineFilmstrip } from "./TimelineFilmstrip";
import { TimelineLongTasks } from "./TimelineLongTasks";
import { TimelineMemoryChart } from "./TimelineMemoryChart";
import { TimelineNetworkWaterfall } from "./TimelineNetworkWaterfall";
import { TimelineSummaryCards } from "./TimelineSummaryCards";

/**
 * 타임라인 분석 화면의 클라이언트 경계 루트.
 * 파싱 상태(useTimelineRecording)를 소유하고, 업로드 전 드롭존 ↔ 분석 결과 뷰를 전환한다.
 */
export function TimelineClient() {
  const { phase, analysis, fileName, error, loadFile, reset } = useTimelineRecording();

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <header className="mb-8">
        <h1 className="text-2xl font-bold">Safari 타임라인 성능 분석</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Safari Web Inspector에서 내보낸 타임라인 recording JSON을 서버 전송 없이 브라우저에서
          분석합니다.
        </p>
      </header>

      {phase !== "done" ? (
        <TimelineDropzone busy={phase === "parsing"} error={error} onFile={loadFile} />
      ) : null}

      {phase === "done" && analysis ? (
        <div className="flex flex-col gap-10">
          <div className="flex items-center justify-between gap-4">
            <p className="min-w-0 truncate text-sm text-muted-foreground">
              {fileName ? `${fileName} | ` : ""}
              {analysis.summary.displayName} | {formatSeconds(analysis.summary.duration)}
            </p>
            <button
              type="button"
              onClick={reset}
              className="shrink-0 rounded-lg border border-border px-3 py-1.5 text-sm transition hover:bg-secondary"
            >
              다른 파일 분석
            </button>
          </div>

          <TimelineSummaryCards summary={analysis.summary} />

          <section>
            <h2 className="mb-3 text-base font-semibold">CPU 사용률</h2>
            <TimelineCpuChart samples={analysis.cpu} range={analysis.timeRange} />
          </section>

          {analysis.memory.length > 0 ? (
            <section>
              <h2 className="mb-3 text-base font-semibold">메모리</h2>
              <TimelineMemoryChart samples={analysis.memory} range={analysis.timeRange} />
            </section>
          ) : null}

          <section>
            <h2 className="mb-3 text-base font-semibold">이벤트 밀도</h2>
            <TimelineDensityChart buckets={analysis.buckets} />
          </section>

          <section>
            <h2 className="mb-3 text-base font-semibold">이벤트 타임라인</h2>
            <TimelineEventsChart events={analysis.events} range={analysis.timeRange} />
          </section>

          <section>
            <h2 className="mb-3 text-base font-semibold">네트워크 워터폴</h2>
            <TimelineNetworkWaterfall requests={analysis.network} range={analysis.timeRange} />
          </section>

          <section>
            <h2 className="mb-3 text-base font-semibold">롱태스크 (상위 10)</h2>
            <TimelineLongTasks tasks={analysis.longTasks} rangeStart={analysis.timeRange.start} />
          </section>

          <section>
            <h2 className="mb-3 text-base font-semibold">필름스트립</h2>
            <TimelineFilmstrip
              frames={analysis.screenshots}
              rangeStart={analysis.timeRange.start}
            />
          </section>
        </div>
      ) : null}
    </div>
  );
}
