/** 초 단위 값을 사람이 읽는 문자열로 (1s 미만은 ms, 1ms 미만은 소수 2자리 ms). */
export const formatSeconds = (seconds: number): string => {
  if (seconds >= 1) {
    return `${seconds.toFixed(2)}s`;
  }
  const ms = seconds * 1000;
  if (ms >= 1 || ms === 0) {
    return `${Math.round(ms)}ms`;
  }
  return `${ms.toFixed(2)}ms`;
};

/** 바이트를 KB/MB 문자열로. */
export const formatBytes = (bytes: number): string => {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
  }
  if (bytes >= 1024) {
    return `${(bytes / 1024).toFixed(1)}KB`;
  }
  return `${bytes}B`;
};

/**
 * 특정 시점(초)을 구간 폭에 맞는 정밀도로 — 구간을 200등분한 해상도까지 표시 (최대 소수 4자리).
 * 눈금이 아닌 툴팁·상세·통계처럼 "이 시각"을 가리키는 값에 쓴다.
 */
export const formatInstant = (seconds: number, span: number): string => {
  const resolution = Math.max(span / 200, 0.0001);
  const decimals = Math.min(Math.max(Math.ceil(-Math.log10(resolution)), 0), 4);
  return `${seconds.toFixed(decimals)}s`;
};

/**
 * 타임라인 상대 시각(초)을 축 라벨용 문자열로.
 * step(눈금 간격, 초)에 맞춰 자릿수를 정한다 — 줌인할수록 세밀하게, 10ms 미만 눈금은 ms 표기.
 */
export const formatAxisTime = (seconds: number, step = 0.1): string => {
  if (step >= 1) {
    return `${seconds.toFixed(0)}s`;
  }
  if (step >= 0.1) {
    return `${seconds.toFixed(1)}s`;
  }
  if (step >= 0.01) {
    return `${seconds.toFixed(2)}s`;
  }
  const ms = seconds * 1000;
  return `${step >= 0.001 ? ms.toFixed(0) : ms.toFixed(1)}ms`;
};
