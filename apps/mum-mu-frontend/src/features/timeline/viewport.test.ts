import { describe, expect, it } from "vitest";
import type { CpuSample, MemorySample, NetworkRequest, TimelineEvent } from "./types";
import {
  clampView,
  computeRangeStats,
  densityBuckets,
  niceTicks,
  panView,
  zoomView,
} from "./viewport";

const FULL = { start: 100, end: 200 };

describe("clampView", () => {
  it("전체 범위 밖으로 나간 구간을 폭 유지한 채 안으로 민다", () => {
    expect(clampView({ start: 90, end: 110 }, FULL)).toEqual({ start: 100, end: 120 });
    expect(clampView({ start: 195, end: 215 }, FULL)).toEqual({ start: 180, end: 200 });
  });

  it("전체보다 넓으면 전체로, 최소 폭보다 좁으면 최소 폭으로", () => {
    expect(clampView({ start: 50, end: 300 }, FULL)).toEqual(FULL);
    const tiny = clampView({ start: 150, end: 150.0000001 }, FULL);
    expect(tiny.end - tiny.start).toBeCloseTo(0.001, 6);
  });
});

describe("zoomView", () => {
  it("anchor를 고정한 채 폭을 factor배로 바꾼다", () => {
    // anchor 150은 구간의 정중앙 → 양쪽이 같은 비율로 줄어든다
    expect(zoomView(FULL, FULL, 150, 0.5)).toEqual({ start: 125, end: 175 });
    // anchor 120: 왼쪽 20·오른쪽 80 → 0.5배 → 왼쪽 10·오른쪽 40
    expect(zoomView(FULL, FULL, 120, 0.5)).toEqual({ start: 110, end: 160 });
  });

  it("축소해도 전체 범위를 넘지 않는다", () => {
    expect(zoomView({ start: 140, end: 160 }, FULL, 150, 100)).toEqual(FULL);
  });
});

describe("panView", () => {
  it("구간을 평행 이동하고 경계에서 멈춘다", () => {
    expect(panView({ start: 120, end: 140 }, FULL, 10)).toEqual({ start: 130, end: 150 });
    expect(panView({ start: 120, end: 140 }, FULL, -50)).toEqual({ start: 100, end: 120 });
  });
});

describe("niceTicks", () => {
  it("1·2·5 × 10ⁿ 간격으로 목표 개수 근처의 눈금을 만든다", () => {
    const { step, ticks } = niceTicks({ start: 0, end: 10 }, 8);
    expect(step).toBe(2);
    expect(ticks).toEqual([0, 2, 4, 6, 8, 10]);
  });

  it("구간 시작이 눈금 배수가 아니면 다음 배수부터 시작한다", () => {
    const { step, ticks } = niceTicks({ start: 1.33, end: 2.1 }, 8);
    expect(step).toBe(0.1);
    expect(ticks.map((t) => Number(t.toFixed(6)))).toEqual([1.4, 1.5, 1.6, 1.7, 1.8, 1.9, 2, 2.1]);
  });

  it("ms 단위까지 내려가도 깔끔한 눈금을 유지한다", () => {
    // span 20ms / 8 = 2.5ms → 1·2·5 중 5ms
    const { step, ticks } = niceTicks({ start: 5.001, end: 5.021 }, 8);
    expect(step).toBeCloseTo(0.005, 9);
    expect(ticks).toHaveLength(4);
    expect(ticks[0]).toBeCloseTo(5.005, 9);
  });
});

const event = (
  source: TimelineEvent["source"],
  start: number,
  duration: number,
): TimelineEvent => ({ source, type: source, label: null, start, duration, extra: null });

describe("densityBuckets", () => {
  it("구간 안 이벤트 시작 시각을 버킷별로 센다", () => {
    const events = [
      event("script", 0, 0.01),
      event("script", 0.05, 0.01),
      event("script", 5, 0.01),
      event("layout", 2, 0.01),
      event("layout", 20, 0.01),
    ];
    const buckets = densityBuckets(events, { start: 0, end: 10 }, 100);
    expect(buckets).toHaveLength(100);
    expect(buckets[0].script).toBe(2);
    expect(buckets[50].script).toBe(1);
    expect(buckets[20].layout).toBe(1);
    // 구간 밖(20s) 이벤트는 제외
    expect(buckets.reduce((sum, b) => sum + b.layout, 0)).toBe(1);
  });
});

describe("computeRangeStats", () => {
  const cpu: CpuSample[] = [
    { t: 1, usage: 10, mainThread: 5, otherThreads: 5 },
    { t: 2, usage: 30, mainThread: 15, otherThreads: 15 },
    { t: 9, usage: 90, mainThread: 80, otherThreads: 10 },
  ];
  const memory: MemorySample[] = [
    { t: 1, jsBytes: 100, totalBytes: 1000 },
    { t: 9, jsBytes: 900, totalBytes: 9000 },
  ];
  const events: TimelineEvent[] = [
    event("script", 1, 0.01),
    event("script", 1.05, 0.01),
    event("script", 2.9, 0.2), // 롱태스크, 구간 끝(3)에 걸침 → 0.1만 점유
    event("script", 1.5, 0.06), // 롱태스크
    event("layout", 2, 0.01),
    event("script", 8, 0.5), // 구간 밖
  ];
  const request = (start: number, duration: number, size: number): NetworkRequest => ({
    url: "https://example.com/a",
    method: "GET",
    status: 200,
    mimeType: "text/plain",
    source: "network",
    transferSize: size,
    start,
    duration,
    size,
    timings: { blocked: 0, wait: 0, receive: 0 },
  });
  const network = [request(0.5, 1, 100), request(2.5, 1, 200), request(5, 1, 400)];

  it("구간 안 샘플·이벤트·요청만 집계한다", () => {
    const stats = computeRangeStats({ cpu, memory, events, network }, { start: 1, end: 3 });
    expect(stats.duration).toBe(2);
    expect(stats.cpuAverage).toBe(20);
    expect(stats.cpuPeak).toBe(30);
    expect(stats.mainThreadAverage).toBe(10);
    expect(stats.memoryPeakBytes).toBe(1000);
    expect(stats.jsHeapPeakBytes).toBe(100);
    expect(stats.scriptEventCount).toBe(4);
    expect(stats.layoutEventCount).toBe(1);
    expect(stats.longTaskCount).toBe(2);
    // [1,1.01] 0.01 + [1.05,1.06] 0.01 + [1.5,1.56] 0.06 + [2.9,3] 클리핑 0.1
    expect(stats.scriptBusyTime).toBeCloseTo(0.18, 5);
    expect(stats.networkCount).toBe(2);
    expect(stats.networkBytes).toBe(300);
  });

  it("샘플이 없는 구간은 CPU·메모리를 null로 둔다", () => {
    const stats = computeRangeStats({ cpu, memory, events, network }, { start: 4, end: 6 });
    expect(stats.cpuAverage).toBeNull();
    expect(stats.memoryPeakBytes).toBeNull();
    expect(stats.networkCount).toBe(1);
  });
});
