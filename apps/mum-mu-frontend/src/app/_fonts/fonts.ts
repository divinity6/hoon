import localFont from "next/font/local";

/**
 * SUIT 가변 폰트 — 라틴·숫자·기호 서브셋(24KB)만 self-host.
 * 한글 글리프는 Pretendard(유니코드 범위 분할, public/fonts/pretendard)에게 넘긴다 — globals.css의 --font-sans 폴백 순서 참고.
 */
export const suit = localFont({
  src: "./SUIT-Variable.latin.woff2",
  variable: "--font-suit",
  weight: "100 900",
  display: "swap",
  preload: true,
});
