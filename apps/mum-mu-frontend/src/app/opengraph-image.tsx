import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { BRAND_MARK_PATH, BRAND_MARK_VIEWBOX } from "./_constants/brandMark";

/**
 * OG 이미지 (Next 파일 규약 — 전 라우트 공통). 빌드 시 정적 PNG로 생성된다.
 * 폰트는 SUIT 정적 인스턴스(400·800, 라틴 서브셋 ttf — Satori는 woff2·가변 폰트를 못 읽음)를 파일에서 읽어 넘긴다.
 * 텍스트는 라틴만(한글은 폰트 데이터를 따로 넣어야 함). 생성 절차는 design.md 타이포그래피 절.
 */
export const alt = "mummu | hoon portfolio";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const loadFont = (file: string) => readFile(path.join(process.cwd(), "src/app/_assets", file));

export default async function OpenGraphImage() {
  const [regular, extraBold] = await Promise.all([
    loadFont("SUIT-Regular.latin.ttf"),
    loadFont("SUIT-ExtraBold.latin.ttf"),
  ]);

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 96px",
        background: "#111111",
        color: "#f5f5f5",
        fontFamily: "SUIT",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ fontSize: 40, fontWeight: 400, color: "#9a9a94" }}>Portfolio</div>
        <div style={{ fontSize: 150, fontWeight: 800, letterSpacing: -6, lineHeight: 1 }}>
          mummu
        </div>
        <div style={{ display: "flex", alignItems: "center", marginTop: 28, fontSize: 32 }}>
          <div
            style={{
              width: 16,
              height: 16,
              borderRadius: 999,
              background: "#fff780",
              marginRight: 16,
            }}
          />
          front-end developer_Jeon sehoon
        </div>
        <div style={{ marginTop: 40, fontSize: 26, color: "#9a9a94" }}>mum-mu.com</div>
      </div>
      <svg
        width={360}
        height={Math.round((360 * BRAND_MARK_VIEWBOX.height) / BRAND_MARK_VIEWBOX.width)}
        viewBox={`0 0 ${BRAND_MARK_VIEWBOX.width} ${BRAND_MARK_VIEWBOX.height}`}
      >
        <path d={BRAND_MARK_PATH} fill="#fff780" />
      </svg>
    </div>,
    {
      ...size,
      fonts: [
        { name: "SUIT", data: regular, weight: 400, style: "normal" },
        { name: "SUIT", data: extraBold, weight: 800, style: "normal" },
      ],
    },
  );
}
