import { parseRecording } from "./parseRecording";
import type { ParseRequestMessage, ParseResponseMessage } from "./types";

/** dom lib와의 타입 충돌 없이 워커 전역을 다루기 위한 최소 인터페이스. */
interface WorkerScope {
  onmessage: ((event: MessageEvent<ParseRequestMessage>) => void) | null;
  postMessage: (message: ParseResponseMessage) => void;
}

const workerScope = self as unknown as WorkerScope;

/**
 * 파싱 전용 워커 — 파일 읽기·JSON.parse·집계를 메인 스레드 밖에서 수행하고,
 * 원본 대신 집계 결과(수십 KB)만 반환해 메모리 상주를 최소화한다.
 */
workerScope.onmessage = async (event: MessageEvent<ParseRequestMessage>) => {
  if (event.data.kind !== "parse") {
    return;
  }
  try {
    const text = await event.data.file.text();
    const analysis = parseRecording(JSON.parse(text));
    workerScope.postMessage({ kind: "result", analysis });
  } catch (error) {
    workerScope.postMessage({
      kind: "error",
      message: error instanceof Error ? error.message : "파일을 분석하지 못했습니다.",
    });
  }
};
