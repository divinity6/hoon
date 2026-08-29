import { describe, expect, it } from "vitest";
import { parseRecording } from "./parseRecording";

const TYPE = {
  cpu: "timeline-record-type-cpu",
  memory: "timeline-record-type-memory",
  script: "timeline-record-type-script",
  layout: "timeline-record-type-layout",
  frame: "timeline-record-type-rendering-frame",
  screenshots: "timeline-record-type-screenshots",
  network: "timeline-record-type-network",
} as const;

const cpuRecord = (t: number, usage: number, mainUsage: number) => ({
  type: TYPE.cpu,
  timestamp: t,
  usage,
  threads: [{ name: "Main Thread", usage: mainUsage, type: "main" }],
});

const memoryRecord = (t: number, jsBytes: number, pageBytes: number) => ({
  type: TYPE.memory,
  timestamp: t,
  categories: [
    { type: "javascript", size: jsBytes },
    { type: "page", size: pageBytes },
  ],
});

const scriptRecord = (
  startTime: number,
  endTime: number,
  eventType = "timer-fired",
  details?: string,
) => ({
  type: TYPE.script,
  eventType,
  startTime,
  endTime,
  ...(details !== undefined ? { details } : {}),
});

const layoutRecord = (startTime: number, endTime: number, eventType = "layout") => ({
  type: TYPE.layout,
  eventType,
  startTime,
  endTime,
});

const networkRecord = (
  archiveStartTime: number,
  startEpochSec: number,
  timeMs: number,
  extra: Record<string, unknown> = {},
) => ({
  type: TYPE.network,
  archiveStartTime,
  entry: {
    startedDateTime: new Date(startEpochSec * 1000).toISOString(),
    time: timeMs,
    request: { method: "POST", url: "https://example.com/api/data?x=1" },
    response: {
      status: 200,
      content: { size: 1234, mimeType: "text/html" },
      _transferSize: 1500,
    },
    timings: { blocked: -1, wait: 200, receive: 50 },
    _fetchType: "Network Load",
    ...extra,
  },
});

const wrap = (records: unknown[], extra: Record<string, unknown> = {}) => ({
  version: 1,
  recording: { displayName: "테스트 기록", records, ...extra },
});

const baseRecords = () => [
  cpuRecord(10, 10, 4),
  cpuRecord(20, 30, 12),
  // [10, 10.1]과 [10.05, 10.2]는 겹침 — 병합 후 0.2s
  scriptRecord(10, 10.1, "timer-fired", "details-x"),
  scriptRecord(10.05, 10.2, "event-dispatched"),
  scriptRecord(15, 15.01, "microtask-dispatched"),
  layoutRecord(12, 12.05),
  layoutRecord(12.04, 12.1, "paint"),
  { type: TYPE.frame, startTime: 10, endTime: 10.01 },
  { type: TYPE.frame, startTime: 11, endTime: 11.1 },
  { type: TYPE.screenshots, timestamp: 10.5, imageData: "data:image/png;base64,AAA" },
  networkRecord(1000, 1010, 500),
  { type: "timeline-record-type-mystery", startTime: 1, endTime: 2 },
];

describe("parseRecording", () => {
  it("유효한 recording을 집계한다", () => {
    const analysis = parseRecording(wrap(baseRecords()));

    expect(analysis.summary.displayName).toBe("테스트 기록");
    expect(analysis.timeRange).toEqual({ start: 10, end: 20 });
    expect(analysis.summary.duration).toBe(10);

    expect(analysis.summary.cpuAverage).toBe(20);
    expect(analysis.summary.cpuPeak).toBe(30);
    expect(analysis.cpu[0]).toEqual({ t: 10, usage: 10, mainThread: 4, otherThreads: 0 });

    // 겹치는 스크립트 구간은 병합해 중복 합산하지 않는다
    expect(analysis.summary.scriptBusyTime).toBeCloseTo(0.21, 5);
    expect(analysis.summary.layoutBusyTime).toBeCloseTo(0.1, 5);

    expect(analysis.summary.frameCount).toBe(2);
    expect(analysis.summary.slowFrameCount).toBe(1);

    expect(analysis.summary.networkCount).toBe(1);
    expect(analysis.summary.networkBytes).toBe(1234);
  });

  it("네트워크 HAR entry를 타임라인 상대 시간으로 변환한다", () => {
    const analysis = parseRecording(wrap(baseRecords()));
    const [request] = analysis.network;

    // startedDateTime(epoch 1010) - archiveStartTime(1000) = 10초
    expect(request.start).toBe(10);
    expect(request.duration).toBe(0.5);
    expect(request.method).toBe("POST");
    expect(request.status).toBe(200);
    expect(request.mimeType).toBe("text/html");
    // 미측정(-1) timing은 0으로 정규화
    expect(request.timings).toEqual({ blocked: 0, wait: 200, receive: 50 });
    expect(request.source).toBe("network");
    expect(request.transferSize).toBe(1500);
  });

  it("_fetchType으로 캐시 응답을 구분하고 요약에 히트 수·바이트를 남긴다", () => {
    const analysis = parseRecording(
      wrap([
        ...baseRecords(),
        networkRecord(1000, 1011, 1, { _fetchType: "Disk Cache" }),
        networkRecord(1000, 1012, 1, { _fetchType: "Memory Cache" }),
        networkRecord(1000, 1013, 1, { _fetchType: undefined }),
      ]),
    );

    expect(analysis.network.map((request) => request.source)).toEqual([
      "network",
      "disk-cache",
      "memory-cache",
      "unknown",
    ]);
    expect(analysis.summary.cacheHitCount).toBe(2);
    expect(analysis.summary.cacheHitBytes).toBe(1234 * 2);
  });

  it("50ms 초과 스크립트를 롱태스크로 수집하고 소요 시간 내림차순 정렬한다", () => {
    const analysis = parseRecording(wrap(baseRecords()));

    expect(analysis.longTasks).toHaveLength(2);
    expect(analysis.longTasks[0].duration).toBeCloseTo(0.15, 5);
    expect(analysis.longTasks[0].label).toBe("event-dispatched");
    expect(analysis.longTasks[1].label).toBe("timer-fired — details-x");
  });

  it("record type별 개수를 짧은 이름으로 집계하고 모르는 타입은 개수만 남기고 무시한다", () => {
    const analysis = parseRecording(wrap(baseRecords()));

    expect(analysis.summary.recordCounts).toEqual({
      cpu: 2,
      script: 3,
      layout: 2,
      "rendering-frame": 2,
      screenshots: 1,
      network: 1,
      mystery: 1,
    });
  });

  it("스크립트·레이아웃 이벤트를 개별 목록으로 수집하고 시각순 정렬한다", () => {
    const analysis = parseRecording(wrap(baseRecords()));

    // script 3 + layout 2 = 5개, start 오름차순
    expect(analysis.events).toHaveLength(5);
    expect(analysis.events.map((event) => event.start)).toEqual([10, 10.05, 12, 12.04, 15]);
    expect(analysis.events[0]).toEqual({
      source: "script",
      type: "timer-fired",
      label: "details-x",
      start: 10,
      duration: expect.closeTo(0.1, 5) as number,
      extra: null,
    });
    // details 없는 layout은 label null
    expect(analysis.events[2]).toEqual({
      source: "layout",
      type: "layout",
      label: null,
      start: 12,
      duration: expect.closeTo(0.05, 5) as number,
      extra: null,
    });
  });

  it("이벤트 추가 정보를 수집한다 — script extraDetails 요약, layout quad 영역", () => {
    const records = [
      {
        type: TYPE.script,
        eventType: "event-dispatched",
        startTime: 1,
        endTime: 1.001,
        details: "pointerdown",
        extraDetails: { type: "pointerdown", defaultPrevented: false },
      },
      {
        type: TYPE.layout,
        eventType: "paint",
        startTime: 2,
        endTime: 2.0001,
        quad: [16, 514, 374, 514, 374, 596, 16, 596],
      },
    ];
    const analysis = parseRecording(wrap(records));

    expect(analysis.events[0].extra).toBe("type=pointerdown, defaultPrevented=false");
    expect(analysis.events[1].extra).toBe("영역 358×82px @ (16, 514)");
  });

  it("CPU 스레드를 메인/기타로 나눠 합산한다", () => {
    const records = [
      {
        type: TYPE.cpu,
        timestamp: 10,
        usage: 297,
        threads: [
          { name: "Main Thread", usage: 90, type: "main" },
          { name: "WebKit Thread", usage: 7, type: "webkit" },
          { name: "Worker 1", usage: 100 },
          { name: "Worker 2", usage: 100 },
        ],
      },
    ];
    const analysis = parseRecording(wrap(records));

    expect(analysis.cpu[0]).toEqual({ t: 10, usage: 297, mainThread: 90, otherThreads: 207 });
  });

  it("memory 레코드를 JS 힙/전체 합산으로 집계하고 피크를 요약에 남긴다", () => {
    const records = [
      cpuRecord(10, 10, 4),
      memoryRecord(11, 8_000_000, 40_000_000),
      memoryRecord(12, 27_000_000, 250_000_000),
      // categories가 없는 memory 레코드는 건너뛴다
      { type: TYPE.memory, timestamp: 13 },
    ];
    const analysis = parseRecording(wrap(records));

    expect(analysis.memory).toEqual([
      { t: 11, jsBytes: 8_000_000, totalBytes: 48_000_000 },
      { t: 12, jsBytes: 27_000_000, totalBytes: 277_000_000 },
    ]);
    expect(analysis.summary.jsHeapPeakBytes).toBe(27_000_000);
    expect(analysis.summary.memoryPeakBytes).toBe(277_000_000);
    // memory 샘플 시각도 시간 범위에 포함된다
    expect(analysis.timeRange.end).toBe(12);
  });

  it("memory 레코드가 없으면 빈 배열과 피크 0을 반환한다", () => {
    const analysis = parseRecording(wrap([cpuRecord(1, 5, 1)]));

    expect(analysis.memory).toEqual([]);
    expect(analysis.summary.jsHeapPeakBytes).toBe(0);
    expect(analysis.summary.memoryPeakBytes).toBe(0);
  });

  it("스크린샷은 최대 16장을 고르게 샘플링한다", () => {
    const shots = Array.from({ length: 20 }, (_, i) => ({
      type: TYPE.screenshots,
      timestamp: i,
      imageData: `data:${i}`,
    }));
    const analysis = parseRecording(wrap(shots));

    expect(analysis.screenshots).toHaveLength(16);
    expect(analysis.screenshots[0].t).toBe(0);
    expect(analysis.screenshots[15].t).toBe(19);
  });

  it("필수 필드가 없는 개별 레코드는 건너뛴다", () => {
    const records = [
      cpuRecord(10, 10, 4),
      { type: TYPE.network, archiveStartTime: 1000, entry: { request: { url: "https://x.com" } } },
      { type: TYPE.script, eventType: "timer-fired" },
    ];
    const analysis = parseRecording(wrap(records));

    expect(analysis.network).toHaveLength(0);
    expect(analysis.summary.scriptBusyTime).toBe(0);
  });

  it("recording 구조가 아니면 오류를 던진다", () => {
    expect(() => parseRecording(null)).toThrow("recording 필드 없음");
    expect(() => parseRecording({})).toThrow("recording 필드 없음");
    expect(() => parseRecording({ recording: {} })).toThrow("records 배열");
  });

  it("지원하지 않는 버전이면 오류를 던진다", () => {
    expect(() => parseRecording({ version: 2, recording: { records: [] } })).toThrow("version 2");
  });

  it("분석 가능한 레코드가 없으면 오류를 던진다", () => {
    expect(() => parseRecording(wrap([]))).toThrow("분석 가능한 레코드가 없습니다");
    // rendering-frame만으로는 시간 범위를 정할 수 없다
    expect(() => parseRecording(wrap([{ type: TYPE.frame, startTime: 1, endTime: 2 }]))).toThrow(
      "분석 가능한 레코드가 없습니다",
    );
  });

  it("displayName이 없으면 기본값을 쓴다", () => {
    const analysis = parseRecording({
      version: 1,
      recording: { records: [cpuRecord(1, 5, 1)] },
    });
    expect(analysis.summary.displayName).toBe("타임라인 기록");
  });
});
