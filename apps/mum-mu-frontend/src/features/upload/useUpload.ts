"use client";

import { useCallback, useEffect, useState } from "react";
import type { UploadedImage, UploadPhase } from "./types";

interface PresignedResponse {
  presignedUrl: string;
  cdnUrl: string;
}

/**
 * S3 이미지 업로드 상태를 관리하는 훅.
 * Presigned URL 발급 → S3 PUT → 목록 갱신 흐름을 소유하고,
 * 화면에는 단계(phase)·결과 URL·이미지 목록만 노출한다.
 *
 * @returns phase — 진행 단계, cdnUrl — 업로드 결과 URL, error — 오류 메시지,
 *   images — 업로드된 이미지 목록, upload — 파일 업로드 실행
 */
export const useUpload = () => {
  const [phase, setPhase] = useState<UploadPhase>("idle");
  const [cdnUrl, setCdnUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [images, setImages] = useState<UploadedImage[]>([]);

  const refreshImages = useCallback(async () => {
    const res = await fetch("/api/images");
    if (res.ok) {
      const data: UploadedImage[] = await res.json();
      setImages(data);
    }
  }, []);

  useEffect(() => {
    void refreshImages();
  }, [refreshImages]);

  const upload = useCallback(
    async (file: File) => {
      setPhase("uploading");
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
        const { presignedUrl, cdnUrl: uploadedUrl }: PresignedResponse = await presignedRes.json();

        const uploadRes = await fetch(presignedUrl, {
          method: "PUT",
          headers: { "Content-Type": file.type },
          body: file,
        });
        if (!uploadRes.ok) {
          throw new Error("S3 업로드 실패");
        }

        setCdnUrl(uploadedUrl);
        setPhase("done");
        void refreshImages();
      } catch (err) {
        setError(err instanceof Error ? err.message : "업로드 실패");
        setPhase("error");
      }
    },
    [refreshImages],
  );

  return { phase, cdnUrl, error, images, upload };
};
