const CONTACTS = [
  { label: "E-mail", value: "divinity456@gmail.com", href: "mailto:divinity456@gmail.com" },
  { label: "GitHub", value: "github.com/divinity6", href: "https://github.com/divinity6" },
];

/** 연락처 섹션 — PDF 마지막 쪽. 전화번호는 공개 웹에 싣지 않는다. */
export function HomeContact() {
  return (
    <section className="mx-auto max-w-7xl px-[5%] py-20">
      <h2 className="text-3xl font-medium tracking-tight sm:text-4xl">Contact</h2>
      <ul className="mt-8 flex flex-col gap-3">
        {CONTACTS.map((item) => (
          <li key={item.label} className="flex items-center gap-2.5 text-lg sm:text-xl">
            <span aria-hidden="true" className="inline-block h-2 w-2 rounded-full bg-brand" />
            <span className="font-semibold">{item.label}</span>
            <span className="text-muted-foreground">|</span>
            <a
              href={item.href}
              target={item.href.startsWith("http") ? "_blank" : undefined}
              rel="noreferrer"
              className="text-foreground/80 underline-offset-4 transition-colors hover:text-brand hover:underline"
            >
              {item.value}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
