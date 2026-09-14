import { HomeLogo } from "./HomeLogo";

const STACK = ["Typescript", "Javascript", "Vue", "React", "Nuxtjs", "Nextjs", "Nodejs"];

/** 대문 첫 화면 — PDF 표지(Portfolio / 워드마크 / 3D 마크)를 웹 비율로 옮긴 것. */
export function HomeHero() {
  return (
    <section className="mx-auto grid max-w-7xl items-center gap-10 px-[5%] py-16 md:min-h-[calc(100dvh-var(--site-nav-h))] md:grid-cols-[1fr_1fr] md:py-10">
      <div className="order-2 md:order-1">
        <p className="text-2xl font-light tracking-tight text-foreground/80 sm:text-3xl">
          Portfolio
        </p>
        <h1 className="mt-1 text-6xl font-extrabold leading-none tracking-tighter sm:text-7xl lg:text-8xl">
          mum-mu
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
        <HomeLogo className="w-[80%] max-w-[520px] md:w-full md:max-w-none" />
      </div>
    </section>
  );
}
