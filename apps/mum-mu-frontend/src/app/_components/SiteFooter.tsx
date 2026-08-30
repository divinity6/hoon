/** 전 페이지 공통 하단 — PDF 각 페이지의 좌하단 "+" 마크와 우하단 화살표를 옮긴 것. */
export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-[5%] py-5 text-xs text-muted-foreground">
        <span aria-hidden="true" className="text-2xl font-light leading-none text-foreground">
          +
        </span>
        <p>
          <span className="text-foreground">kombiniert</span> | Jeon sehoon | 2026
        </p>
        <a
          href="https://github.com/divinity6"
          target="_blank"
          rel="noreferrer"
          className="text-2xl font-light leading-none text-foreground transition-colors hover:text-brand"
          aria-label="GitHub"
        >
          →
        </a>
      </div>
    </footer>
  );
}
