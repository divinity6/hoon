/**
 * 라우트별 첫 로드 JS/CSS 크기(gzip)를 표로 출력한다.
 * Next 16에서 제거된 build 출력의 Size/First Load JS 컬럼 대체.
 *
 * 제거 사유였던 부정확성(vercel/next.js#83815)을 피하기 위해 모듈 그래프 추정이 아니라
 * 프리렌더된 HTML이 실제 참조하는 <script>/<link> 태그를 합산한다:
 * - 레이아웃/병렬 라우트 귀속 오류 없음 — 해당 라우트가 실제로 내려주는 청크만 집계
 * - CSS를 JS로 오분류하지 않음 — 별도 컬럼으로 분리
 * - next/dynamic 청크는 초기 HTML에 없으므로 첫 로드에 포함되지 않음
 * - nomodule(polyfills) 청크는 모던 브라우저가 받지 않으므로 별도 표기
 *
 * 한계: 프리렌더(○) 페이지만 측정 가능 — 동적(ƒ) 라우트·API는 HTML 산출물이 없다.
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const nextDir = path.join(appRoot, ".next");
const htmlRoot = path.join(nextDir, "server", "app");

if (!existsSync(htmlRoot)) {
  console.error("빌드 산출물이 없습니다. 먼저 `pnpm build`를 실행하세요.");
  process.exit(1);
}

const htmlFiles = [];
const walk = (dir) => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(p);
    else if (entry.name.endsWith(".html")) htmlFiles.push(p);
  }
};
walk(htmlRoot);

const gzipCache = new Map();
const gzipKb = (assetPath) => {
  if (!gzipCache.has(assetPath)) {
    const file = path.join(nextDir, assetPath.replace(/^\/_next\//, ""));
    gzipCache.set(assetPath, gzipSync(readFileSync(file)).length / 1024);
  }
  return gzipCache.get(assetPath);
};

const sumKb = (assets) => [...assets].reduce((s, a) => s + gzipKb(a), 0);

const routes = htmlFiles
  .map((file) => {
    const html = readFileSync(file, "utf8");
    const js = new Set();
    const polyfills = new Set();
    const css = new Set();

    for (const [tag] of html.matchAll(/<script\b[^>]*>/g)) {
      const src = tag.match(/src="(\/_next\/static\/[^"]+\.js)"/);
      if (!src) continue;
      // Turbopack은 noModule(카멜케이스), webpack은 nomodule로 출력 → 대소문자 무시
      (/\bnomodule\b/i.test(tag) ? polyfills : js).add(src[1]);
    }
    for (const [tag] of html.matchAll(/<link\b[^>]*>/g)) {
      if (!/rel="stylesheet"/.test(tag)) continue;
      const href = tag.match(/href="(\/_next\/static\/[^"]+\.css)"/);
      if (href) css.add(href[1]);
    }

    const rel = path.relative(htmlRoot, file).replace(/\.html$/, "");
    const route = rel === "index" ? "/" : `/${rel.replace(/\/index$/, "")}`;
    return { route, js, polyfills, css };
  })
  .sort((a, b) => a.route.localeCompare(b.route));

// 전 라우트가 공유하는 청크 — "고유 JS" 계산 기준
const sharedJs = [...routes[0].js].filter((c) => routes.every((r) => r.js.has(c)));
const sharedSet = new Set(sharedJs);
const kb = (n) => `${n.toFixed(1)} KB`;

console.log("\n라우트별 첫 로드 크기 (gzip, 프리렌더 페이지 기준)\n");
console.log(
  `${"라우트".padEnd(20)}${"JS".padStart(10)}${"고유 JS".padStart(12)}${"CSS".padStart(10)}`,
);
for (const r of routes) {
  const own = [...r.js].filter((c) => !sharedSet.has(c));
  console.log(
    `${r.route.padEnd(20)}${kb(sumKb(r.js)).padStart(10)}${kb(sumKb(own)).padStart(12)}${kb(sumKb(r.css)).padStart(10)}`,
  );
}
console.log(`\n공통 JS (전 라우트 공유): ${kb(sumKb(sharedJs))}`);
console.log(
  `polyfills (nomodule — 모던 브라우저는 다운로드하지 않아 JS 합계에서 제외): ${kb(sumKb(routes[0].polyfills))}`,
);
console.log("※ 동적(ƒ) 라우트와 API는 프리렌더 HTML이 없어 측정 대상에서 제외됩니다.\n");
