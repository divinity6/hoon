import Link from "next/link";
import { BrandMark } from "./BrandMark";

interface IntroCard {
  label: string;
  title: string;
  description: string;
  href: string;
  external?: boolean;
}

const CARDS: IntroCard[] = [
  {
    label: "performance",
    title: "Safari 타임라인 분석",
    description: "100MB급 성능 기록을 서버 없이 브라우저에서 분석",
    href: "/perf/timeline",
  },
  {
    label: "github",
    title: "divinity6",
    description: "모노레포 소스와 배포 파이프라인",
    href: "https://github.com/divinity6",
    external: true,
  },
];

/** 소개 섹션 — PDF 2쪽(노랑 풀배경 + 카드 4개)을 옮긴 것. 문구는 이력서(2026-09-13판) 요약 문단 기준. 카드는 각 페이지로 가는 진입점. */
export function HomeIntro() {
  return (
    <section data-theme="yellow" className="bg-background text-foreground">
      <div className="mx-auto grid max-w-7xl gap-12 px-[5%] py-20 md:grid-cols-[1.1fr_1fr] md:items-center">
        <div>
          <p className="break-keep text-2xl font-light leading-snug sm:text-3xl">
            화면을 구성하는 일만큼, <br className="hidden sm:block" />
            <strong className="font-bold">팀 전체에 도움이 되는 구조</strong>를 만드는 일을
            좋아합니다.
          </p>
          <p className="mt-8 max-w-xl break-keep text-base leading-relaxed text-foreground/80 sm:text-lg">
            1인 프론트로 서비스를 운영하며{" "}
            <strong className="font-semibold text-foreground">접수 스파이크 캐시 설계</strong>와{" "}
            <strong className="font-semibold text-foreground">사진 서비스 신규 오픈</strong> 경험이
            있습니다. 모바일 Safari 크래시 같은 문제는{" "}
            <strong className="font-semibold text-foreground">
              브라우저 메모리 수준에서 원인을 찾아
            </strong>{" "}
            해결했습니다.
          </p>
        </div>

        <ul className="grid grid-cols-2 gap-3">
          {CARDS.map((card) => (
            <li key={card.label}>
              <Link
                href={card.href}
                target={card.external ? "_blank" : undefined}
                rel={card.external ? "noreferrer" : undefined}
                className="group relative flex aspect-square flex-col justify-between rounded-2xl bg-primary p-4 text-primary-foreground transition-transform hover:-translate-y-0.5"
              >
                <span aria-hidden="true" className="absolute right-4 top-3 text-xl font-light">
                  +
                </span>
                <span className="text-sm font-medium opacity-80">{card.title}</span>
                <span className="text-lg font-semibold">&lt;{card.label}&gt;</span>
                <span className="pr-10 text-xs leading-relaxed opacity-70">{card.description}</span>
                <span
                  aria-hidden="true"
                  className="absolute bottom-4 right-4 h-8 w-8 rounded-full bg-[radial-gradient(circle_at_35%_30%,#ffffff_0%,#fff780_35%,#8a8433_100%)] transition-transform group-hover:scale-110"
                />
              </Link>
            </li>
          ))}
          <li className="relative flex aspect-square flex-col justify-between rounded-2xl border border-border p-4">
            <BrandMark className="h-8 w-auto" />
            <span className="text-lg font-semibold">&lt;mummu&gt;</span>
            <span
              aria-hidden="true"
              className="absolute bottom-4 right-4 h-8 w-8 rounded-full bg-[radial-gradient(circle_at_35%_30%,#6b6b6b_0%,#1e1e1e_60%)]"
            />
          </li>
        </ul>
      </div>
    </section>
  );
}
