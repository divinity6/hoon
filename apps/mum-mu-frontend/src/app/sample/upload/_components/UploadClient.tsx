"use client";

import { useRef } from "react";
import { useUpload } from "@/features/upload";

/**
 * 이미지 업로드 화면의 클라이언트 경계 루트.
 * 업로드 상태(useUpload)를 소유하고, 파일 선택 → 진행/결과 표시 → 갤러리를 조립한다.
 */
export function UploadClient() {
  const inputRef = useRef<HTMLInputElement>(null);
  const { phase, cdnUrl, error, images, upload } = useUpload();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      void upload(file);
    }
    event.target.value = "";
  };

  return (
    <div className="mx-auto max-w-2xl p-8">
      <h1 className="mb-6 text-2xl font-bold">이미지 업로드</h1>

      <div
        role="button"
        tabIndex={0}
        aria-label="업로드할 이미지 선택"
        className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-border p-12 transition hover:border-muted-foreground"
        onClick={() => inputRef.current?.click()}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            inputRef.current?.click();
          }
        }}
      >
        <p className="text-muted-foreground">클릭하여 이미지 선택</p>
        <p className="mt-1 text-sm text-muted-foreground">JPG, PNG, WEBP</p>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />

      {phase === "uploading" ? (
        <p className="mt-4 text-center text-muted-foreground">업로드 중...</p>
      ) : null}

      {phase === "error" ? <p className="mt-4 text-center text-destructive">{error}</p> : null}

      {phase === "done" && cdnUrl ? (
        <div className="mt-6 rounded-lg bg-secondary p-3">
          <p className="mb-1 text-sm text-muted-foreground">CDN URL</p>
          <a
            href={cdnUrl}
            target="_blank"
            rel="noreferrer"
            className="break-all text-sm text-blue-600 hover:underline"
          >
            {cdnUrl}
          </a>
        </div>
      ) : null}

      {images.length > 0 ? (
        <div className="mt-10">
          <h2 className="mb-4 text-lg font-semibold">업로드된 이미지</h2>
          <div className="grid grid-cols-3 gap-3">
            {images.map((image) => (
              <a key={image.key} href={image.cdnUrl} target="_blank" rel="noreferrer">
                <img
                  src={`${image.cdnUrl}?w=300&f=webp`}
                  alt={image.key}
                  className="aspect-square w-full rounded-lg object-cover"
                />
              </a>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
