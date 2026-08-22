/** Safari 타임라인 recording 분석 결과의 공개 타입 모음. */

/** CPU 사용률 샘플 (타임라인 상대 초). */
export interface CpuSample {
  t: number;
  /** 전체 사용률 (%) — 멀티코어 합산이라 100% 초과 가능 */
  usage: number;
  /** 메인 스레드 사용률 (%) */
  mainThread: number;
  /** 워커 등 메인 외 스레드 사용률 합 (%) */
  otherThreads: number;
}

/** 네트워크 요청 요약 (HAR entry에서 추출). */
export interface NetworkRequest {
  url: string;
  method: string;
  status: number;
  mimeType: string;
  /** 타임라인 상대 시작 시각 (초) */
  start: number;
  /** 전체 소요 시간 (초) */
  duration: number;
  /** 응답 본문 크기 (bytes) */
  size: number;
  /** 구간별 소요 (ms) — HAR timings에서 -1(미측정)은 0으로 정규화 */
  timings: {
    blocked: number;
    wait: number;
    receive: number;
  };
}

/** 시간 버킷별 이벤트 밀도. */
export interface EventBucket {
  /** 버킷 중앙 시각 (초) */
  t: number;
  script: number;
  layout: number;
}

/** 개별 이벤트 발생 (이벤트 타임라인 트랙용). */
export interface TimelineEvent {
  /** 레코드 출처 층 */
  source: "script" | "layout";
  /** eventType (예: event-dispatched, timer-fired, layout) */
  type: string;
  /** 세부 이름 (예: click, message, IntersectionObserver) — 없으면 null */
  label: string | null;
  start: number;
  /** 소요 시간 (초) */
  duration: number;
  /** 추가 정보 — script는 extraDetails 요약, layout은 영향 영역(quad bbox). 없으면 null */
  extra: string | null;
}

/** 50ms를 초과한 스크립트 작업. */
export interface LongTask {
  start: number;
  /** 소요 시간 (초) */
  duration: number;
  label: string;
}

/** 메모리 사용량 샘플 (타임라인 상대 초). */
export interface MemorySample {
  t: number;
  /** JS 힙 크기 (bytes, javascript 카테고리) */
  jsBytes: number;
  /** 전체 메모리 — 카테고리 합계 (bytes) */
  totalBytes: number;
}

/** 필름스트립용 스크린샷 프레임. */
export interface ScreenshotFrame {
  t: number;
  dataUrl: string;
}

/** 요약 카드에 표시할 집계 지표. */
export interface TimelineSummary {
  displayName: string;
  /** 분석 구간 길이 (초) */
  duration: number;
  /** 스크립트 점유 시간 — 구간 병합 후 합계 (초) */
  scriptBusyTime: number;
  /** 레이아웃·페인트 점유 시간 — 구간 병합 후 합계 (초) */
  layoutBusyTime: number;
  networkCount: number;
  networkBytes: number;
  cpuAverage: number;
  cpuPeak: number;
  frameCount: number;
  /** 16.7ms(60fps 예산) 초과 프레임 수 */
  slowFrameCount: number;
  /** JS 힙 최대 (bytes) — memory 레코드가 없으면 0 (Memory 계측 꺼진 기록) */
  jsHeapPeakBytes: number;
  /** 전체 메모리 최대 — 카테고리 합계 기준 (bytes), 없으면 0 */
  memoryPeakBytes: number;
  /** record type별 개수 (접두사 제거된 짧은 이름 기준) */
  recordCounts: Record<string, number>;
}

/** 워커 파싱이 반환하는 전체 분석 결과. */
export interface TimelineAnalysis {
  summary: TimelineSummary;
  cpu: CpuSample[];
  memory: MemorySample[];
  network: NetworkRequest[];
  /** 시각순 정렬된 개별 이벤트 (상한 초과 시 앞부분만) */
  events: TimelineEvent[];
  buckets: EventBucket[];
  longTasks: LongTask[];
  screenshots: ScreenshotFrame[];
  /** 실제 레코드가 존재하는 시간 범위 (초) */
  timeRange: { start: number; end: number };
}

/** 파싱 진행 단계. */
export type ParsePhase = "idle" | "parsing" | "done" | "error";

/** 메인 → 워커 파싱 요청. */
export interface ParseRequestMessage {
  kind: "parse";
  file: File;
}

/** 워커 → 메인 파싱 응답. */
export type ParseResponseMessage =
  | { kind: "result"; analysis: TimelineAnalysis }
  | { kind: "error"; message: string };
