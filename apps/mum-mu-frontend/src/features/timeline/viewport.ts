import type {
  CpuSample,
  EventBucket,
  MemorySample,
  NetworkRequest,
  RangeStats,
  TimelineEvent,
  TimeRange,
} from "./types";

/** 줌 최소 구간 (초) — 이보다 좁게는 확대하지 않는다. */
export const MIN_VIEW_SPAN = 0.001;
const LONG_TASK_THRESHOLD = 0.05;
const TICK_STEPS = [1, 2, 5];

const spanOf = (range: TimeRange): number => Math.max(range.end - range.start, 0);

/** 구간을 전체 범위 안으로 밀어 넣는다 — 폭은 유지하되 전체보다 넓으면 전체로. */
export const clampView = (view: TimeRange, full: TimeRange): TimeRange => {
  const fullSpan = spanOf(full);
  const span = Math.min(Math.max(spanOf(view), MIN_VIEW_SPAN), fullSpan);
  let start = view.start;
  if (start < full.start) {
    start = full.start;
  }
  if (start + span > full.end) {
    start = full.end - span;
  }
  return { start, end: start + span };
};

/**
 * anchor(커서 시각)를 고정한 채 구간 폭을 factor배로 바꾼다.
 * factor < 1 확대, > 1 축소. 결과는 전체 범위로 클램프.
 */
export const zoomView = (
  view: TimeRange,
  full: TimeRange,
  anchor: number,
  factor: number,
): TimeRange => {
  const clampedAnchor = Math.min(Math.max(anchor, view.start), view.end);
  return clampView(
    {
      start: clampedAnchor - (clampedAnchor - view.start) * factor,
      end: clampedAnchor + (view.end - clampedAnchor) * factor,
    },
    full,
  );
};

/** 구간을 delta(초)만큼 평행 이동한다. 전체 범위 밖으로는 나가지 않는다. */
export const panView = (view: TimeRange, full: TimeRange, delta: number): TimeRange => {
  return clampView({ start: view.start + delta, end: view.end + delta }, full);
};

/** 두 구간이 겹치는지 (경계 접촉은 겹침으로 본다). */
export const overlaps = (a: TimeRange, b: TimeRange): boolean => {
  return a.start <= b.end && a.end >= b.start;
};

/**
 * 구간에 맞는 "보기 좋은" 눈금 간격(1·2·5 × 10ⁿ 초)과 눈금 시각 목록.
 * targetCount는 목표 눈금 수 — 실제는 그 근처로 떨어진다.
 */
export const niceTicks = (view: TimeRange, targetCount = 8): { step: number; ticks: number[] } => {
  const span = Math.max(spanOf(view), MIN_VIEW_SPAN);
  const rawStep = span / targetCount;
  const magnitude = 10 ** Math.floor(Math.log10(rawStep));
  const step =
    TICK_STEPS.map((m) => m * magnitude).find((candidate) => candidate >= rawStep) ??
    10 * magnitude;
  const ticks: number[] = [];
  const first = Math.ceil(view.start / step) * step;
  for (let t = first; t <= view.end + step * 1e-6; t += step) {
    // 부동소수 누적 오차로 4.999999… 같은 값이 나오지 않게 step 배수로 재정렬
    ticks.push(Math.round(t / step) * step);
  }
  return { step, ticks };
};

/** 이벤트 시작 시각을 구간 안 count개 버킷으로 나눠 스크립트/레이아웃 밀도를 센다. */
export const densityBuckets = (
  events: TimelineEvent[],
  range: TimeRange,
  count: number,
): EventBucket[] => {
  const span = Math.max(spanOf(range), MIN_VIEW_SPAN);
  const buckets: EventBucket[] = Array.from({ length: count }, (_, i) => {
    return { t: range.start + ((i + 0.5) * span) / count, script: 0, layout: 0 };
  });
  for (const event of events) {
    if (event.start < range.start || event.start > range.end) {
      continue;
    }
    const index = Math.min(Math.floor(((event.start - range.start) / span) * count), count - 1);
    buckets[index][event.source] += 1;
  }
  return buckets;
};

/** [시작, 끝] 구간 목록을 병합해 총 점유 시간을 구한다 — 중첩 이벤트 중복 합산 방지. */
const mergedDuration = (intervals: Array<[number, number]>): number => {
  if (intervals.length === 0) {
    return 0;
  }
  const sorted = [...intervals].sort((a, b) => a[0] - b[0]);
  let total = 0;
  let [currentStart, currentEnd] = sorted[0];
  for (const [start, end] of sorted.slice(1)) {
    if (start > currentEnd) {
      total += currentEnd - currentStart;
      currentStart = start;
      currentEnd = end;
    } else if (end > currentEnd) {
      currentEnd = end;
    }
  }
  return total + (currentEnd - currentStart);
};

const average = (values: number[]): number | null => {
  return values.length > 0 ? values.reduce((sum, v) => sum + v, 0) / values.length : null;
};

const peak = (values: number[]): number | null => {
  return values.length > 0 ? Math.max(...values) : null;
};

interface RangeStatsSource {
  cpu: CpuSample[];
  memory: MemorySample[];
  events: TimelineEvent[];
  network: NetworkRequest[];
}

/**
 * 구간(브러시 선택·뷰포트)의 집계 지표.
 * CPU·메모리는 워커가 고르게 샘플링한 값 기준이라 좁은 구간에서는 근사치.
 */
export const computeRangeStats = (source: RangeStatsSource, range: TimeRange): RangeStats => {
  const inRange = (t: number) => t >= range.start && t <= range.end;
  const cpu = source.cpu.filter((sample) => inRange(sample.t));
  const memory = source.memory.filter((sample) => inRange(sample.t));

  const scriptIntervals: Array<[number, number]> = [];
  let scriptEventCount = 0;
  let layoutEventCount = 0;
  let longTaskCount = 0;
  for (const event of source.events) {
    const end = event.start + event.duration;
    if (!overlaps({ start: event.start, end }, range)) {
      continue;
    }
    if (event.source === "script") {
      scriptEventCount += 1;
      scriptIntervals.push([Math.max(event.start, range.start), Math.min(end, range.end)]);
      if (event.duration > LONG_TASK_THRESHOLD && inRange(event.start)) {
        longTaskCount += 1;
      }
    } else {
      layoutEventCount += 1;
    }
  }

  const network = source.network.filter((request) => {
    return overlaps({ start: request.start, end: request.start + request.duration }, range);
  });

  return {
    duration: spanOf(range),
    cpuAverage: average(cpu.map((sample) => sample.usage)),
    cpuPeak: peak(cpu.map((sample) => sample.usage)),
    mainThreadAverage: average(cpu.map((sample) => sample.mainThread)),
    memoryPeakBytes: peak(memory.map((sample) => sample.totalBytes)),
    jsHeapPeakBytes: peak(memory.map((sample) => sample.jsBytes)),
    scriptBusyTime: mergedDuration(scriptIntervals),
    scriptEventCount,
    layoutEventCount,
    longTaskCount,
    networkCount: network.length,
    networkBytes: network.reduce((sum, request) => sum + request.size, 0),
  };
};
