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
    label: "chat",
    title: "AI 챗봇",
    description: "프로젝트·기술 스택을 대화로 묻는 화면 (백엔드 연결 예정)",
    href: "/chat",
  },
  {
    label: "timeline",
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

/** 소개 섹션 — PDF 2쪽(노랑 풀배경 + 카드 4개)을 옮긴 것. 카드는 각 페이지로 가는 진입점. */
export function HomeIntro() {
  return (
    <section data-theme="yellow" className="bg-background text-foreground">
      <div className="mx-auto grid max-w-7xl gap-12 px-[5%] py-20 md:grid-cols-[1.1fr_1fr] md:items-center">
        <div>
          <p className="text-2xl font-light leading-snug sm:text-3xl">
            일관된 사용자 경험을 제공하기 위해 <br className="hidden sm:block" />
            끊임없이 고민합니다.
          </p>
          <p className="mt-8 text-2xl font-light leading-snug sm:text-3xl">
            일반 사용자 뿐만아니라 개발자들에게도 <br className="hidden sm:block" />
            <strong className="font-bold">일관된 경험을 제공할 수 있는 API</strong>를{" "}
            <br className="hidden sm:block" />
            설계하여 <strong className="font-bold">개발 생산성을 높입니다.</strong>
          </p>

          <div className="mt-12 text-xs">
            <p className="font-semibold">*kombiniert</p>
            <p className="mt-1 leading-relaxed text-muted-foreground">
              독일어 &lsquo;kombinieren&rsquo;의 과거 분사 형태 &lsquo;kombiniert&rsquo;은
              [결합하다], [연관시키다], [결론을 도출하다]의 뜻을 가지고 있습니다.
            </p>
          </div>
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
            <span className="text-lg font-semibold">&lt;kombiniert&gt;</span>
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
