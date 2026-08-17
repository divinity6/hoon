/** 초 단위 값을 사람이 읽는 문자열로 (1s 미만은 ms). */
export const formatSeconds = (seconds: number): string => {
  if (seconds >= 1) {
    return `${seconds.toFixed(2)}s`;
  }
  return `${Math.round(seconds * 1000)}ms`;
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

/** 타임라인 상대 시각(초)을 축 라벨용 문자열로. */
export const formatAxisTime = (seconds: number): string => {
  return `${seconds.toFixed(1)}s`;
};
