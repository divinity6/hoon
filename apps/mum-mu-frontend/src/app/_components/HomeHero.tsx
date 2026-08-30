import Image from "next/image";

const STACK = ["Typescript", "Javascript", "Vue", "React", "Nuxtjs", "Nextjs", "Nodejs"];

/** 대문 첫 화면 — PDF 표지(2025 Portfolio / kombiniert / 3D K)를 웹 비율로 옮긴 것. */
export function HomeHero() {
  return (
    <section className="mx-auto grid max-w-7xl items-center gap-10 px-[5%] py-16 md:min-h-[calc(100dvh-var(--site-nav-h))] md:grid-cols-[1.1fr_1fr] md:py-10">
      <div className="order-2 md:order-1">
        <p className="text-2xl font-light tracking-tight text-foreground/80 sm:text-3xl">
          2026 Portfolio
        </p>
        <h1 className="mt-1 text-6xl font-extrabold leading-none tracking-tighter sm:text-7xl lg:text-8xl">
          kombiniert
        </h1>
        <p className="mt-5 flex items-center gap-2.5 text-lg font-medium sm:text-xl">
          <span aria-hidden="true" className="inline-block h-2.5 w-2.5 rounded-full bg-brand" />
          front-end developer_Jeon sehoon
        </p>

        <ul className="mt-12 flex flex-wrap gap-1.5" aria-label="기술 스택">
          {STACK.map((name) => (
            <li
              key={name}
              className="rounded-full border border-foreground/60 px-2.5 py-0.5 text-xs text-foreground/80"
            >
              {name}
            </li>
          ))}
        </ul>
      </div>

      <div className="order-1 flex justify-center md:order-2 md:justify-end">
        {/* 3D K는 래스터 원본만 존재 — 표시 폭 2배(1600w)로 최적화한 webp, LCP 후보라 priority */}
        <Image
          src="/brand/k-3d.webp"
          alt="kombiniert 3D 로고"
          width={1600}
          height={1184}
          priority
          sizes="(min-width: 768px) 40vw, 80vw"
          className="w-[80%] max-w-[520px] drop-shadow-[0_24px_48px_rgba(255,247,128,0.12)] md:w-full"
        />
      </div>
    </section>
  );
}
