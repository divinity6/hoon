"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useCallback, useState } from "react";

// three.js(~170KB gzip)는 대문 첫 로드 번들에서 분리 — 정적 이미지를 먼저 그리고 씬은 뒤에 붙는다
const HomeLogoScene = dynamic(
  () => import("./HomeLogoScene").then((module) => module.HomeLogoScene),
  { ssr: false },
);

interface HomeLogoProps {
  className?: string;
}

/**
 * 히어로 로고 — 3D 씬(Three.js) 위에 정적 폴백 이미지를 겹쳐 두고,
 * 씬이 준비되면 이미지를 걷는다. WebGL이 없거나 초기화에 실패하면 이미지를 그대로 유지한다.
 */
export function HomeLogo({ className }: HomeLogoProps) {
  const [mode, setMode] = useState<"loading" | "scene" | "fallback">(() =>
    typeof window !== "undefined" && !hasWebGL() ? "fallback" : "loading",
  );
  const handleFallback = useCallback(() => setMode("fallback"), []);

  return (
    <div className={`relative aspect-[1600/1184] ${className ?? ""}`}>
      {mode !== "fallback" ? (
        <HomeLogoScene
          onFallback={handleFallback}
          className="absolute inset-0 [&>canvas]:transition-opacity"
        />
      ) : null}
      {/* 정적 폴백 — LCP 후보라 priority. 씬이 첫 프레임을 그리면 아래에서 서서히 사라진다 */}
      <Image
        src="/brand/m-3d.webp"
        alt="mum-mu 3D 로고"
        width={1600}
        height={1184}
        priority
        sizes="(min-width: 768px) 40vw, 80vw"
        onLoad={() => {
          if (mode === "loading") {
            // 이미지가 준비된 뒤에만 씬 페이드인 — 씬이 먼저 뜨면 빈 자리가 보인다
            setMode((prev) => (prev === "loading" ? "scene" : prev));
          }
        }}
        className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-700 ${
          mode === "scene" ? "opacity-0" : "opacity-100"
        }`}
      />
    </div>
  );
}

const hasWebGL = () => {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
};
