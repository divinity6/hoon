"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useCallback, useState, useSyncExternalStore } from "react";
import fallbackImage from "../_assets/m-3d.webp";

// three.js(~170KB gzip)는 대문 첫 로드 번들에서 분리 — 정적 이미지를 먼저 그리고 씬은 뒤에 붙는다
const HomeMarkScene = dynamic(
  () => import("./HomeMarkScene").then((module) => module.HomeMarkScene),
  { ssr: false },
);

interface HomeMarkClientProps {
  className?: string;
}

/**
 * 히어로 3D 마크 — 3D 씬(Three.js) 위에 정적 폴백 이미지를 겹쳐 두고,
 * 씬이 준비되면 이미지를 걷는다. WebGL이 없거나 초기화에 실패하면 이미지를 그대로 유지한다.
 */
export function HomeMarkClient({ className }: HomeMarkClientProps) {
  const [mode, setMode] = useState<"loading" | "scene" | "fallback">("loading");
  const handleFallback = useCallback(() => setMode("fallback"), []);
  // WebGL 판정은 useSyncExternalStore로 — 서버 스냅샷(true)으로 hydration을 맞춘 뒤 클라이언트 값으로 넘어간다.
  // 초기 상태에서 window를 보면 WebGL 없는 환경에서 서버("loading")·클라이언트("fallback") 마크업이 달라 React #418이 난다
  const webglSupported = useSyncExternalStore(subscribeNever, getWebGLSupport, () => true);
  const effectiveMode = webglSupported ? mode : "fallback";

  return (
    <div className={`relative aspect-[1600/1184] ${className ?? ""}`}>
      {effectiveMode !== "fallback" ? (
        <HomeMarkScene
          onFallback={handleFallback}
          className="absolute inset-0 [&>canvas]:transition-opacity"
        />
      ) : null}
      {/* 정적 폴백 — LCP 후보라 priority. 씬이 첫 프레임을 그리면 아래에서 서서히 사라진다.
          public/ 경로가 아닌 import인 이유: 내용 해시 파일명 + immutable 캐시를 받아 교체 시 브라우저·최적화·CDN 캐시가 자동 무효화됨 */}
      <Image
        src={fallbackImage}
        alt="mummu 3D 마크"
        priority
        sizes="(min-width: 768px) 40vw, 80vw"
        onLoad={() => {
          if (mode === "loading") {
            // 이미지가 준비된 뒤에만 씬 페이드인 — 씬이 먼저 뜨면 빈 자리가 보인다
            setMode((prev) => (prev === "loading" ? "scene" : prev));
          }
        }}
        className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-700 ${
          effectiveMode === "scene" ? "opacity-0" : "opacity-100"
        }`}
      />
    </div>
  );
}

const subscribeNever = () => () => {};

// 스냅샷은 참조가 안정적이어야 하므로 한 번만 판정해 캐시
let webglSupport: boolean | undefined;
const getWebGLSupport = () => {
  if (webglSupport === undefined) {
    webglSupport = hasWebGL();
  }
  return webglSupport;
};

const hasWebGL = () => {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
};
