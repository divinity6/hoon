/** 업로드 진행 단계. */
export type UploadPhase = "idle" | "uploading" | "done" | "error";

/** 업로드되어 CDN으로 서빙 중인 이미지. */
export interface UploadedImage {
  key: string;
  cdnUrl: string;
}
