import type { Metadata } from "next";
import { suit } from "./_fonts/fonts";
import { SiteFooter } from "./_components/SiteFooter";
import { SiteNavigatorClient } from "./_components/SiteNavigatorClient";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "mummu | hoon portfolio",
    template: "%s | mummu",
  },
  description:
    "front-end developer Jeon sehoon 포트폴리오 — 직접 만든 도구를 돌려볼 수 있는 작업실",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className={suit.variable}>
      <head>
        {/* Pretendard 한글은 유니코드 범위 92분할 self-host — 쓰인 글자 범위의 파일만 내려받는다.
            next/font는 unicode-range 분할을 지원하지 않아 수동 링크가 유일한 경로 */}
        {/* eslint-disable-next-line @next/next/no-css-tags */}
        <link rel="stylesheet" href="/fonts/pretendard/pretendardvariable-dynamic-subset.css" />
      </head>
      <body className="flex min-h-dvh flex-col">
        <SiteNavigatorClient />
        <div className="flex-1">{children}</div>
        <SiteFooter />
      </body>
    </html>
  );
}
