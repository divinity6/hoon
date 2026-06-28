"use client";

import { useRef, useState } from "react";

type UploadState = "idle" | "uploading" | "done" | "error";

export default function UploadPage() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<UploadState>("idle");
  const [cdnUrl, setCdnUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleUpload(file: File) {
    setState("uploading");
    setCdnUrl(null);
    setError(null);

    try {
      const presignedRes = await fetch("/api/upload/presigned", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename: file.name, contentType: file.type }),
      });

      if (!presignedRes.ok) {
        throw new Error("Presigned URL 발급 실패");
      }

      const { presignedUrl, cdnUrl: url } = await presignedRes.json();

      const uploadRes = await fetch(presignedUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });

      if (!uploadRes.ok) {
        throw new Error("S3 업로드 실패");
      }

      setCdnUrl(url);
      setState("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "업로드 실패");
      setState("error");
    }
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      handleUpload(file);
    }
  }

  return (
    <div className="mx-auto max-w-lg p-8">
      <h1 className="mb-6 text-2xl font-bold">이미지 업로드</h1>

      <div
        className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 p-12 transition hover:border-gray-400"
        onClick={() => inputRef.current?.click()}
      >
        <p className="text-gray-500">클릭하여 이미지 선택</p>
        <p className="mt-1 text-sm text-gray-400">JPG, PNG, WEBP</p>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />

      {state === "uploading" && <p className="mt-4 text-center text-gray-500">업로드 중...</p>}

      {state === "error" && <p className="mt-4 text-center text-red-500">{error}</p>}

      {state === "done" && cdnUrl && (
        <div className="mt-6">
          <img src={cdnUrl} alt="업로드된 이미지" className="w-full rounded-lg" />
          <div className="mt-3 rounded-lg bg-gray-100 p-3">
            <p className="mb-1 text-sm text-gray-500">CDN URL</p>
            <a
              href={cdnUrl}
              target="_blank"
              rel="noreferrer"
              className="break-all text-sm text-blue-600 hover:underline"
            >
              {cdnUrl}
            </a>
          </div>
          <div className="mt-3 rounded-lg bg-gray-100 p-3">
            <p className="mb-1 text-sm text-gray-500">리사이징 예시</p>
            <a
              href={`${cdnUrl}?w=400&f=webp`}
              target="_blank"
              rel="noreferrer"
              className="break-all text-sm text-blue-600 hover:underline"
            >
              {cdnUrl}?w=400&f=webp
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
