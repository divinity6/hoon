"use client";

import { useEffect, useRef } from "react";
import {
  AmbientLight,
  Color,
  DirectionalLight,
  ExtrudeGeometry,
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
import { BRAND_MARK_PATH_3D, BRAND_MARK_VIEWBOX } from "../_constants/brandMark";

interface HomeLogoSceneProps {
  /** 렌더러 초기화 실패(WebGL 미지원 등) 시 호출 — 부모가 정적 이미지로 되돌린다 */
  onFallback: () => void;
  className?: string;
}

const BRAND_YELLOW = 0xfff780;

/** SVG 패스 문자열 → 세 겹 두께로 돌출한 M 마크 지오메트리 (원점 중심, 뷰포트 단위 1 = SVG 1) */
const buildMarkGeometry = () => {
  const shapePath = new ShapePath();
  // SVGLoader의 파서는 <path d> 문자열을 ShapePath에 채워 넣는다 — 내부 API가 아닌 공개 정적 메서드
  const shapes = SVGLoader.createShapes(parsePath(shapePath, BRAND_MARK_PATH_3D));
  const geometry = new ExtrudeGeometry(shapes, {
    depth: 14,
    bevelEnabled: true,
    // 베개처럼 부푼 앞면 = 넓은 베벨. 폭은 3D 패스의 홈 반지름(6.5)보다 작게 (홈이 홈통으로 늘어지는 것 방지)
    bevelThickness: 8,
    bevelSize: 5.5,
    bevelOffset: 0,
    bevelSegments: 14,
    curveSegments: 24,
  });
  // SVG는 y가 아래로 커지므로 뒤집고, 마크 중심을 원점으로
  geometry.scale(1, -1, 1);
  geometry.translate(-BRAND_MARK_VIEWBOX.width / 2, BRAND_MARK_VIEWBOX.height / 2, -7);
  geometry.computeVertexNormals();
  return geometry;
};

/**
 * three의 SVGLoader는 문서 전체를 파싱하는 API만 공개하므로, 최소 SVG 문서로 감싸 path 하나만 뽑는다.
 * 단일 패스 상수라 런타임 비용은 무시할 수준.
 */
const parsePath = (target: ShapePath, d: string): ShapePath => {
  const loader = new SVGLoader();
  const parsed = loader.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`);
  const [first] = parsed.paths;
  if (!first) {
    return target;
  }
  return first;
};

/**
 * 대문 히어로의 Three.js 3D M 마크.
 * 벡터 마크를 돌출·베벨 처리해 노랑 재질로 렌더링하고, 포인터 위치에 따라 살짝 기울인다.
 * 화면 밖·탭 비활성·reduced-motion에서는 렌더 루프를 멈춘다.
 */
export function HomeLogoScene({ onFallback, className }: HomeLogoSceneProps) {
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
      roughness: 0.44,
      metalness: 0,
      clearcoat: 0.45,
      clearcoatRoughness: 0.28,
    });
    const mesh = new Mesh(buildMarkGeometry(), material);
    const pivot = new Group();
    pivot.add(mesh);
    scene.add(pivot);

    // 환경맵·톤매핑 없이 조명 3점만 — PDF K 렌더의 "흰 하이라이트 / 노랑 중간 / 올리브 그림자" 3단을 직접 만든다
    const key = new DirectionalLight(0xffffff, 1.9);
    key.position.set(-60, 120, 220);
    const hotspot = new PointLight(0xffffff, 42000, 0, 2);
    hotspot.position.set(-15, 45, 160);
    const rim = new DirectionalLight(0xfff2a8, 0.7);
    rim.position.set(170, -90, 110);
    const shadowTint = new HemisphereLight(0xfff780, 0x4a4718, 0.5);
    scene.add(key, hotspot, rim, shadowTint, new AmbientLight(0x8a8433, 0.35));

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
      // 마크 폭(155.6 + 베벨)이 뷰포트 폭의 ~85%를 차지하도록 거리 조정
      const fovRad = (camera.fov * Math.PI) / 180;
      const visibleWidthAt = (distance: number) =>
        2 * distance * Math.tan(fovRad / 2) * camera.aspect;
      camera.position.z = 420;
      while (visibleWidthAt(camera.position.z) < 200 && camera.position.z < 1500) {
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
    };
    if (reduceMotion) {
      pivot.rotation.set(base.x, base.y, 0);
      renderer.render(scene, camera);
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
  }, [onFallback]);

  return (
    <div ref={hostRef} className={className} aria-hidden="true" data-testid="home-logo-scene" />
  );
}
