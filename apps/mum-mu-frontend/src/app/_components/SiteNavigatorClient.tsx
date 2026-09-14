"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandMark } from "./BrandMark";

interface NavItem {
  href: string;
  label: string;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Main" },
  { href: "/perf/timeline", label: "Performance" },
];

/**
 * 전 페이지 공통 상단 바 — 포트폴리오 PDF의 메타 바(Portfolio | (front-end developer) | …)와
 * 프로젝트 페이지 navigator(Main Introduction 001 002 …)를 하나로 합친 것 — 괄호 넘버링은 항목이 적어 뺐다.
 */
export function SiteNavigatorClient() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-20 h-[var(--site-nav-h)] border-b border-border bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-6 px-[5%]">
        <Link href="/" className="flex items-center gap-2.5 text-sm font-semibold tracking-tight">
          <BrandMark className="h-3.5 w-auto text-brand" />
          mummu
        </Link>

        <span className="hidden text-xs text-muted-foreground md:inline">
          &lt;front-end developer&gt;
        </span>

        <nav aria-label="주요 페이지" className="flex items-center gap-1 text-xs">
          <span className="mr-2 hidden items-center gap-1.5 text-muted-foreground sm:inline-flex">
            <span aria-hidden="true" className="inline-block h-2 w-2 rounded-full bg-brand" />
            navigator
          </span>
          {NAV_ITEMS.map((item) => {
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-full px-2.5 py-1 transition-colors hover:text-foreground ${
                  active ? "bg-secondary text-brand" : "text-muted-foreground"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
