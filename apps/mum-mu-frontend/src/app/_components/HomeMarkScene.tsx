"use client";

import { useEffect, useRef } from "react";
import {
  AmbientLight,
  Color,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshPhysicalMaterial,
  PerspectiveCamera,
  PointLight,
  Scene,
  ShapePath,
  WebGLRenderer,
} from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { BRAND_MARK_PATH_3D } from "../_constants/brandMark";
import { buildInflatedShapeGeometry } from "../_lib/inflatedShapeGeometry";

interface HomeMarkSceneProps {
  /** 렌더러 초기화 실패(WebGL 미지원 등) 시 호출 — 부모가 정적 이미지로 되돌린다 */
  onFallback: () => void;
  /** 첫 프레임을 실제로 그린 직후 1회 호출 — 부모가 이 시점에 폴백 이미지와 캔버스를 크로스페이드한다 */
  onReady: () => void;
  className?: string;
}

const BRAND_YELLOW = 0xfff780;

/** 부풀리기 파라미터 — 폭 rimRadius 이하의 띠(팔)는 전면이 곡면, 더 두꺼운 곳(하단 몸통)은 가장자리만 곡면이고 가운데는 평평 */
const INFLATE = {
  spacing: 1,
  rimRadius: 70,
  height: 17,
  curveDivisions: 16,
  iterations: 220,
} as const;

/**
 * SVG 패스 → 쿠션처럼 부푼 M 마크 앞면 (원점 중심, y-up, 단위 1 = SVG 1).
 * 돌출+베벨 대신 막 부풀리기(푸아송)를 쓰는 이유: 베벨은 폭이 오목 반지름에 묶여 넓은 곡면을 만들 수 없고,
 * 평평한 앞면에는 하이라이트가 흐르지 못해 "테두리 두른 판"으로 보였다. 기울기가 ±0.35rad라 뒷면은 보이지 않아 앞면만 만든다.
 */
const buildMarkGeometry = () => {
  const [shape] = parsePath(BRAND_MARK_PATH_3D).toShapes();
  if (!shape) {
    throw new Error("BRAND_MARK_PATH_3D produced no shape");
  }
  const geometry = buildInflatedShapeGeometry(shape, INFLATE);
  geometry.translate(0, 0, -INFLATE.height / 2);
  return geometry;
};

/**
 * three의 SVGLoader는 문서 전체를 파싱하는 API만 공개하므로, 최소 SVG 문서로 감싸 path 하나만 뽑는다.
 * 단일 패스 상수라 런타임 비용은 무시할 수준.
 */
const parsePath = (d: string): ShapePath => {
  const loader = new SVGLoader();
  const parsed = loader.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`);
  const [first] = parsed.paths;
  return first ?? new ShapePath();
};

/**
 * 대문 히어로의 Three.js 3D M 마크.
 * 벡터 마크를 쿠션처럼 부풀려 노랑 재질로 렌더링하고, 포인터 위치에 따라 살짝 기울인다.
 * 화면 밖·탭 비활성·reduced-motion에서는 렌더 루프를 멈춘다.
 */
export function HomeMarkScene({ onFallback, onReady, className }: HomeMarkSceneProps) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) {
      return undefined;
    }

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "low-power",
        // 헤드리스 캡처(폴백 이미지 생성)에서 canvas.toDataURL을 쓰기 위해 유지 — 단일 소형 캔버스라 비용 무시
        preserveDrawingBuffer: true,
      });
    } catch {
      onFallback();
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";

    const scene = new Scene();

    const camera = new PerspectiveCamera(28, 1, 10, 2000);
    camera.position.set(0, 0, 420);

    const material = new MeshPhysicalMaterial({
      color: new Color(BRAND_YELLOW),
      roughness: 0.42,
      metalness: 0,
      clearcoat: 0.8,
      clearcoatRoughness: 0.45,
    });
    let mesh: Mesh;
    try {
      mesh = new Mesh(buildMarkGeometry(), material);
    } catch {
      renderer.dispose();
      renderer.domElement.remove();
      onFallback();
      return undefined;
    }
    const pivot = new Group();
    pivot.add(mesh);
    scene.add(pivot);

    // 환경맵·톤매핑 없이 조명만 — PDF K 렌더의 "흰 하이라이트 / 노랑 중간 / 올리브 그림자" 3단.
    // 곡면이 있으므로 키 라이트(좌상)만으로 좌상→우하 명암이 생기고, 포인트 라이트 하이라이트는 곡률을 따라 길게 늘어진다
    const key = new DirectionalLight(0xffffff, 1.45);
    key.position.set(-130, 170, 170);
    const hotspot = new PointLight(0xffffff, 40000, 0, 2);
    hotspot.position.set(-40, 80, 130);
    const rim = new DirectionalLight(0xfff2a8, 0.3);
    rim.position.set(170, -90, 110);
    const shadowTint = new HemisphereLight(0xfffbc4, 0x2f2c0c, 0.75);
    scene.add(key, hotspot, rim, shadowTint, new AmbientLight(0x5c5720, 0.35));

    // 포인터 → 목표 기울기, 매 프레임 lerp로 따라감. 기본 자세는 PDF 렌더처럼 살짝 우측·아래로 튼 각도
    const base = { x: -0.1, y: -0.28 };
    const target = { x: base.x, y: base.y };
    const current = { x: base.x, y: base.y };
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const onPointerMove = (event: PointerEvent) => {
      const nx = (event.clientX / window.innerWidth) * 2 - 1;
      const ny = (event.clientY / window.innerHeight) * 2 - 1;
      target.y = base.y + nx * 0.35;
      target.x = base.x + ny * 0.25;
    };
    const onPointerLeave = () => {
      target.x = base.x;
      target.y = base.y;
    };
    if (!reduceMotion) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onPointerLeave);
    }

    const resize = () => {
      const { clientWidth, clientHeight } = host;
      if (clientWidth === 0 || clientHeight === 0) {
        return;
      }
      renderer.setSize(clientWidth, clientHeight, false);
      camera.aspect = clientWidth / clientHeight;
      // 마크 폭(155.6)이 뷰포트 폭의 ~87%를 차지하도록 거리 조정 — 기울였을 때 가까운 쪽이 커지는 여유 포함
      const fovRad = (camera.fov * Math.PI) / 180;
      const visibleWidthAt = (distance: number) =>
        2 * distance * Math.tan(fovRad / 2) * camera.aspect;
      camera.position.z = 420;
      while (visibleWidthAt(camera.position.z) < 178 && camera.position.z < 1500) {
        camera.position.z += 10;
      }
      camera.updateProjectionMatrix();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    resize();

    let visible = true;
    const io = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? true;
    });
    io.observe(host);

    // 첫 프레임이 캔버스에 실제로 그려진 뒤에야 준비 신호 — 이미지 로드 시점에 걷으면 three 청크가 늦을 때 빈 화면이 깜빡인다
    let ready = false;
    const markReady = () => {
      if (!ready) {
        ready = true;
        onReady();
      }
    };

    let frame = 0;
    let start = performance.now();
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (!visible || document.hidden) {
        return;
      }
      const t = (now - start) / 1000;
      current.x += (target.x - current.x) * 0.06;
      current.y += (target.y - current.y) * 0.06;
      pivot.rotation.x = current.x + (reduceMotion ? 0 : Math.sin(t * 0.8) * 0.03);
      pivot.rotation.y = current.y + (reduceMotion ? 0 : Math.cos(t * 0.6) * 0.04);
      pivot.position.y = reduceMotion ? 0 : Math.sin(t * 0.9) * 3;
      renderer.render(scene, camera);
      markReady();
    };
    if (reduceMotion) {
      pivot.rotation.set(base.x, base.y, 0);
      renderer.render(scene, camera);
      markReady();
    } else {
      start = performance.now();
      frame = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
      mesh.geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [onFallback, onReady]);

  return (
    <div ref={hostRef} className={className} aria-hidden="true" data-testid="home-mark-scene" />
  );
}
