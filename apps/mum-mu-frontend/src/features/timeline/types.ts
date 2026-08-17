/** Safari 타임라인 recording 분석 결과의 공개 타입 모음. */

/** CPU 사용률 샘플 (타임라인 상대 초). */
export interface CpuSample {
  t: number;
  /** 전체 사용률 (%) */
  usage: number;
  /** 메인 스레드 사용률 (%) */
  mainThread: number;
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

/** 50ms를 초과한 스크립트 작업. */
export interface LongTask {
  start: number;
  /** 소요 시간 (초) */
  duration: number;
  label: string;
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
  /** record type별 개수 (접두사 제거된 짧은 이름 기준) */
  recordCounts: Record<string, number>;
}

/** 워커 파싱이 반환하는 전체 분석 결과. */
export interface TimelineAnalysis {
  summary: TimelineSummary;
  cpu: CpuSample[];
  network: NetworkRequest[];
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
