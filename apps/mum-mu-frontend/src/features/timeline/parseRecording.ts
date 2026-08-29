import type {
  CpuSample,
  LongTask,
  MemorySample,
  NetworkRequest,
  NetworkSource,
  ScreenshotFrame,
  TimelineAnalysis,
  TimelineEvent,
} from "./types";

const RECORD_TYPE_PREFIX = "timeline-record-type-";
const LONG_TASK_THRESHOLD = 0.05;
const FRAME_BUDGET = 1 / 60;
const MAX_CPU_SAMPLES = 600;
const MAX_MEMORY_SAMPLES = 600;
const MAX_EVENTS = 20000;
const MAX_SCREENSHOTS = 16;
const MAX_LONG_TASKS = 10;

const isRecord = (value: unknown): value is Record<string, unknown> => {
  return typeof value === "object" && value !== null;
};

const asNumber = (value: unknown): number | null => {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
};

const asString = (value: unknown): string | null => {
  return typeof value === "string" ? value : null;
};

/** [시작, 끝] 구간 목록을 병합해 총 점유 시간을 구한다 — 중첩 레코드의 중복 합산 방지. */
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

/** script 레코드의 extraDetails를 "key=value" 요약 문자열로 (없으면 null). */
const summarizeExtraDetails = (value: unknown): string | null => {
  if (!isRecord(value)) {
    return null;
  }
  const parts = Object.entries(value).map(([key, entry]) => {
    return `${key}=${typeof entry === "object" ? JSON.stringify(entry) : String(entry)}`;
  });
  if (parts.length === 0) {
    return null;
  }
  const joined = parts.join(", ");
  return joined.length > 120 ? `${joined.slice(0, 119)}…` : joined;
};

/** layout 레코드의 quad(모서리 4점 x,y 배열)를 영향 영역 문자열로 (없으면 null). */
const quadToArea = (value: unknown): string | null => {
  if (!Array.isArray(value) || value.length !== 8) {
    return null;
  }
  const numbers = value.map(asNumber);
  if (numbers.some((n) => n === null)) {
    return null;
  }
  const quad = numbers as number[];
  const xs = [quad[0], quad[2], quad[4], quad[6]];
  const ys = [quad[1], quad[3], quad[5], quad[7]];
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  const width = Math.max(...xs) - minX;
  const height = Math.max(...ys) - minY;
  return `영역 ${Math.round(width)}×${Math.round(height)}px @ (${Math.round(minX)}, ${Math.round(minY)})`;
};

/** 배열에서 최대 limit개를 고르게 샘플링한다. */
const sampleEvenly = <T>(items: T[], limit: number): T[] => {
  if (items.length <= limit) {
    return items;
  }
  return Array.from({ length: limit }, (_, i) => {
    return items[Math.round((i * (items.length - 1)) / (limit - 1))];
  });
};

/**
 * Safari HAR 확장 필드 `_fetchType`을 응답 출처로 매핑한다.
 * WebKit HARBuilder가 내보내는 문자열: "Network Load" | "Memory Cache" | "Disk Cache" | "Service Worker".
 */
const toNetworkSource = (value: unknown): NetworkSource => {
  switch (asString(value)) {
    case "Network Load":
      return "network";
    case "Memory Cache":
      return "memory-cache";
    case "Disk Cache":
      return "disk-cache";
    case "Service Worker":
      return "service-worker";
    default:
      return "unknown";
  }
};

/** HAR entry 1건을 NetworkRequest로 변환한다. 필수 필드가 없으면 null. */
const toNetworkRequest = (record: Record<string, unknown>): NetworkRequest | null => {
  const entry = record.entry;
  const archiveStartTime = asNumber(record.archiveStartTime);
  if (!isRecord(entry) || archiveStartTime === null) {
    return null;
  }
  const request = isRecord(entry.request) ? entry.request : null;
  const response = isRecord(entry.response) ? entry.response : null;
  const content = response && isRecord(response.content) ? response.content : null;
  const timings = isRecord(entry.timings) ? entry.timings : null;
  const startedDateTime = asString(entry.startedDateTime);
  const url = request ? asString(request.url) : null;
  if (startedDateTime === null || url === null) {
    return null;
  }
  const startEpoch = Date.parse(startedDateTime) / 1000;
  const timing = (key: string): number => {
    const value = timings ? asNumber(timings[key]) : null;
    return value !== null && value >= 0 ? value : 0;
  };
  return {
    url,
    method: (request && asString(request.method)) ?? "GET",
    status: (response && asNumber(response.status)) ?? 0,
    mimeType: (content && asString(content.mimeType)) ?? "",
    source: toNetworkSource(entry._fetchType),
    transferSize: response ? asNumber(response._transferSize) : null,
    start: startEpoch - archiveStartTime,
    duration: (asNumber(entry.time) ?? 0) / 1000,
    size: (content && asNumber(content.size)) ?? 0,
    timings: { blocked: timing("blocked"), wait: timing("wait"), receive: timing("receive") },
  };
};

/**
 * Safari Web Inspector 타임라인 내보내기 JSON을 분석 결과로 집계한다.
 * WebKit 비공식 포맷이므로 방어적으로 파싱한다 — 모르는 record type은 무시,
 * 필수 구조가 없으면 즉시 오류.
 */
export const parseRecording = (raw: unknown): TimelineAnalysis => {
  if (!isRecord(raw) || !isRecord(raw.recording)) {
    throw new Error("Safari 타임라인 내보내기 파일이 아닙니다 (recording 필드 없음).");
  }
  const version = asNumber(raw.version);
  if (version !== null && version > 1) {
    throw new Error(`지원하지 않는 파일 버전입니다 (version ${version}).`);
  }
  const { recording } = raw;
  const records = Array.isArray(recording.records) ? recording.records : null;
  if (records === null) {
    throw new Error("records 배열이 없어 분석할 수 없습니다.");
  }

  const cpu: CpuSample[] = [];
  const memory: MemorySample[] = [];
  const network: NetworkRequest[] = [];
  const screenshots: ScreenshotFrame[] = [];
  const scriptIntervals: Array<[number, number]> = [];
  const layoutIntervals: Array<[number, number]> = [];
  const scriptStarts: number[] = [];
  const layoutStarts: number[] = [];
  const longTasks: LongTask[] = [];
  const events: TimelineEvent[] = [];
  const recordCounts: Record<string, number> = {};
  let frameCount = 0;
  let slowFrameCount = 0;

  for (const item of records) {
    if (!isRecord(item)) {
      continue;
    }
    const type = asString(item.type);
    if (type === null) {
      continue;
    }
    const shortType = type.startsWith(RECORD_TYPE_PREFIX)
      ? type.slice(RECORD_TYPE_PREFIX.length)
      : type;
    recordCounts[shortType] = (recordCounts[shortType] ?? 0) + 1;

    const startTime = asNumber(item.startTime);
    const endTime = asNumber(item.endTime);

    switch (shortType) {
      case "cpu": {
        const t = asNumber(item.timestamp);
        const usage = asNumber(item.usage);
        if (t === null || usage === null) {
          break;
        }
        const threads = Array.isArray(item.threads) ? item.threads : [];
        let mainThread = 0;
        let otherThreads = 0;
        for (const thread of threads) {
          if (!isRecord(thread)) {
            continue;
          }
          const threadUsage = asNumber(thread.usage);
          if (threadUsage === null) {
            continue;
          }
          if (thread.type === "main") {
            mainThread += threadUsage;
          } else {
            otherThreads += threadUsage;
          }
        }
        cpu.push({ t, usage, mainThread, otherThreads });
        break;
      }
      case "memory": {
        const t = asNumber(item.timestamp);
        if (t === null || !Array.isArray(item.categories)) {
          break;
        }
        let jsBytes = 0;
        let totalBytes = 0;
        for (const category of item.categories) {
          if (!isRecord(category)) {
            continue;
          }
          const size = asNumber(category.size);
          if (size === null) {
            continue;
          }
          totalBytes += size;
          if (category.type === "javascript") {
            jsBytes += size;
          }
        }
        memory.push({ t, jsBytes, totalBytes });
        break;
      }
      case "script": {
        if (startTime === null || endTime === null) {
          break;
        }
        scriptIntervals.push([startTime, endTime]);
        scriptStarts.push(startTime);
        const duration = endTime - startTime;
        const eventType = asString(item.eventType) ?? "script";
        const details = asString(item.details);
        events.push({
          source: "script",
          type: eventType,
          label: details,
          start: startTime,
          duration,
          extra: summarizeExtraDetails(item.extraDetails),
        });
        if (duration > LONG_TASK_THRESHOLD) {
          longTasks.push({
            start: startTime,
            duration,
            label: details ? `${eventType} — ${details}` : eventType,
          });
        }
        break;
      }
      case "layout": {
        if (startTime === null || endTime === null) {
          break;
        }
        layoutIntervals.push([startTime, endTime]);
        layoutStarts.push(startTime);
        events.push({
          source: "layout",
          type: asString(item.eventType) ?? "layout",
          label: null,
          start: startTime,
          duration: endTime - startTime,
          extra: quadToArea(item.quad),
        });
        break;
      }
      case "rendering-frame": {
        if (startTime === null || endTime === null) {
          break;
        }
        frameCount += 1;
        if (endTime - startTime > FRAME_BUDGET) {
          slowFrameCount += 1;
        }
        break;
      }
      case "screenshots": {
        const t = asNumber(item.timestamp);
        const dataUrl = asString(item.imageData);
        if (t !== null && dataUrl !== null) {
          screenshots.push({ t, dataUrl });
        }
        break;
      }
      case "network": {
        const converted = toNetworkRequest(item);
        if (converted !== null) {
          network.push(converted);
        }
        break;
      }
      default:
        break;
    }
  }

  const eventTimes = [
    ...cpu.map((sample) => sample.t),
    ...memory.map((sample) => sample.t),
    ...scriptStarts,
    ...layoutStarts,
    ...network.map((request) => request.start),
    ...screenshots.map((frame) => frame.t),
  ];
  if (eventTimes.length === 0) {
    throw new Error("분석 가능한 레코드가 없습니다.");
  }
  const start = Math.min(...eventTimes);
  const end = Math.max(
    ...eventTimes,
    ...network.map((request) => request.start + request.duration),
  );
  const span = Math.max(end - start, 0.001);
  const cacheHits = network.filter((request) => {
    return request.source !== "network" && request.source !== "unknown";
  });

  network.sort((a, b) => a.start - b.start);
  longTasks.sort((a, b) => b.duration - a.duration);
  events.sort((a, b) => a.start - b.start);

  return {
    summary: {
      displayName: asString(recording.displayName) ?? "타임라인 기록",
      duration: span,
      scriptBusyTime: mergedDuration(scriptIntervals),
      layoutBusyTime: mergedDuration(layoutIntervals),
      networkCount: network.length,
      networkBytes: network.reduce((sum, request) => sum + request.size, 0),
      cacheHitCount: cacheHits.length,
      cacheHitBytes: cacheHits.reduce((sum, request) => sum + request.size, 0),
      cpuAverage:
        cpu.length > 0 ? cpu.reduce((sum, sample) => sum + sample.usage, 0) / cpu.length : 0,
      cpuPeak: cpu.length > 0 ? Math.max(...cpu.map((sample) => sample.usage)) : 0,
      frameCount,
      slowFrameCount,
      jsHeapPeakBytes: memory.reduce((max, sample) => Math.max(max, sample.jsBytes), 0),
      memoryPeakBytes: memory.reduce((max, sample) => Math.max(max, sample.totalBytes), 0),
      recordCounts,
    },
    cpu: sampleEvenly(
      cpu.sort((a, b) => a.t - b.t),
      MAX_CPU_SAMPLES,
    ),
    memory: sampleEvenly(
      memory.sort((a, b) => a.t - b.t),
      MAX_MEMORY_SAMPLES,
    ),
    network,
    events: events.slice(0, MAX_EVENTS),
    longTasks: longTasks.slice(0, MAX_LONG_TASKS),
    screenshots: sampleEvenly(
      screenshots.sort((a, b) => a.t - b.t),
      MAX_SCREENSHOTS,
    ),
    timeRange: { start, end },
  };
};
