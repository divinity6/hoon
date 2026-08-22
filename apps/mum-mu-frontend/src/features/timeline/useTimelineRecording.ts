"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type {
  ParsePhase,
  ParseRequestMessage,
  ParseResponseMessage,
  TimelineAnalysis,
} from "./types";

/**
 * 타임라인 recording 파일의 파싱 상태를 관리하는 훅.
 * 파일을 받으면 워커 1개를 띄워 파싱하고(순차 — 새 파일이 오면 기존 워커 교체),
 * 완료 즉시 워커를 종료해 메모리를 회수한다.
 *
 * @returns phase — 진행 단계, analysis — 분석 결과, fileName — 업로드 파일명, error — 오류 메시지, loadFile/reset
 */
export const useTimelineRecording = () => {
  const [phase, setPhase] = useState<ParsePhase>("idle");
  const [analysis, setAnalysis] = useState<TimelineAnalysis | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const workerRef = useRef<Worker | null>(null);

  useEffect(() => {
    return () => {
      workerRef.current?.terminate();
    };
  }, []);

  const loadFile = useCallback((file: File) => {
    workerRef.current?.terminate();
    const worker = new Worker(new URL("./parse.worker.ts", import.meta.url));
    workerRef.current = worker;
    setPhase("parsing");
    setAnalysis(null);
    setFileName(file.name);
    setError(null);

    worker.onmessage = (event: MessageEvent<ParseResponseMessage>) => {
      if (event.data.kind === "result") {
        setAnalysis(event.data.analysis);
        setPhase("done");
      } else {
        setError(event.data.message);
        setPhase("error");
      }
      worker.terminate();
      workerRef.current = null;
    };
    worker.onerror = () => {
      setError("파싱 워커에서 오류가 발생했습니다.");
      setPhase("error");
      worker.terminate();
      workerRef.current = null;
    };

    const message: ParseRequestMessage = { kind: "parse", file };
    worker.postMessage(message);
  }, []);

  const reset = useCallback(() => {
    workerRef.current?.terminate();
    workerRef.current = null;
    setPhase("idle");
    setAnalysis(null);
    setFileName(null);
    setError(null);
  }, []);

  return { phase, analysis, fileName, error, loadFile, reset };
};
