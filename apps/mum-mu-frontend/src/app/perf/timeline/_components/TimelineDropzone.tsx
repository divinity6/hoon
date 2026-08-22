"use client";

import { useRef, useState } from "react";

interface TimelineDropzoneProps {
  busy: boolean;
  error: string | null;
  onFile: (file: File) => void;
}

/**
 * recording JSON 파일을 드래그앤드롭 또는 클릭으로 받는 입력 영역.
 * 파싱 중에는 입력을 막고 진행 문구를 보여준다.
 */
export function TimelineDropzone({ busy, error, onFile }: TimelineDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const acceptFile = (file: File | undefined) => {
    if (file && !busy) {
      onFile(file);
    }
  };

  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        aria-label="타임라인 recording JSON 파일 선택"
        className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-14 transition ${
          dragging
            ? "border-foreground bg-secondary"
            : "border-border hover:border-muted-foreground"
        } ${busy ? "pointer-events-none opacity-60" : ""}`}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            inputRef.current?.click();
          }
        }}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          acceptFile(event.dataTransfer.files[0]);
        }}
      >
        {busy ? (
          <>
            <p className="font-medium">파싱 중…</p>
            <p className="text-sm text-muted-foreground">
              워커에서 처리 중이라 화면은 멈추지 않아요
            </p>
          </>
        ) : (
          <>
            <p className="font-medium">recording JSON을 여기에 놓거나 클릭해서 선택</p>
            <p className="text-sm text-muted-foreground">
              Safari Web Inspector → 타임라인 → 내보내기 파일 | 서버 전송 없이 브라우저에서만 분석
            </p>
          </>
        )}
      </div>
      {error ? <p className="mt-3 text-sm text-destructive">{error}</p> : null}
      <input
        ref={inputRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={(event) => {
          acceptFile(event.target.files?.[0]);
          event.target.value = "";
        }}
      />
    </div>
  );
}
