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
  // 씬이 첫 프레임을 그린 뒤에만 전환 — 이미지 onLoad 시점에 걷으면 three 청크가 늦을 때 빈 화면이 깜빡였다(2026-09-14)
  const handleReady = useCallback(
    () => setMode((prev) => (prev === "loading" ? "scene" : prev)),
    [],
  );
  // WebGL 판정은 useSyncExternalStore로 — 서버 스냅샷(true)으로 hydration을 맞춘 뒤 클라이언트 값으로 넘어간다.
  // 초기 상태에서 window를 보면 WebGL 없는 환경에서 서버("loading")·클라이언트("fallback") 마크업이 달라 React #418이 난다
  const webglSupported = useSyncExternalStore(subscribeNever, getWebGLSupport, () => true);
  const effectiveMode = webglSupported ? mode : "fallback";

  return (
    <div className={`relative aspect-[1600/1184] ${className ?? ""}`}>
      {effectiveMode !== "fallback" ? (
        <HomeMarkScene
          onFallback={handleFallback}
          onReady={handleReady}
          className={`absolute inset-0 transition-opacity duration-700 ${
            effectiveMode === "scene" ? "opacity-100" : "opacity-0"
          }`}
        />
      ) : null}
      {/* 정적 폴백 — LCP 후보라 priority. 씬이 첫 프레임을 그리면(onReady) 캔버스 페이드인과 동시에 사라진다(크로스페이드).
          public/ 경로가 아닌 import인 이유: 내용 해시 파일명 + immutable 캐시를 받아 교체 시 브라우저·최적화·CDN 캐시가 자동 무효화됨.
          alt는 비움(장식 — 브랜드명은 옆 h1이 전달): iOS Safari가 로드 전 alt 텍스트와 깨진 이미지 아이콘·얇은 테두리를 그리던 문제.
          placeholder="blur"는 쓰지 않는다 — 투명 배경의 노란 M을 흐리면 주변에 빛이 번졌다 사라지는 것처럼 보임(2026-09-14) */}
      <Image
        src={fallbackImage}
        alt=""
        priority
        sizes="(min-width: 768px) 40vw, 80vw"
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
