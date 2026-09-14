import type { Metadata } from "next";
import { suit } from "./_fonts/fonts";
import { SiteFooter } from "./_components/SiteFooter";
import { SiteNavigatorClient } from "./_components/SiteNavigatorClient";
import "./globals.css";

const SITE_URL = "https://mum-mu.com";
const SITE_DESCRIPTION =
  "front-end developer Jeon sehoon 포트폴리오 — 서비스를 구축하는 일만큼, 팀 전체에 도움이 되는 구조를 만드는 일을 좋아합니다.";

// OG 이미지는 app/opengraph-image.tsx(파일 규약)가 전 라우트에 자동 적용된다
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "mummu | hoon portfolio",
    template: "%s | mummu",
  },
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    url: "/",
    siteName: "mummu",
    title: "mummu | hoon portfolio",
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: "mummu | hoon portfolio",
    description: SITE_DESCRIPTION,
  },
  robots: { index: true, follow: true },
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
