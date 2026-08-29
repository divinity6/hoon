import type { ReactNode } from "react";

interface TimelineTrackProps {
  title: string;
  children: ReactNode;
}

/** 트랙 한 줄 — 제목을 왼쪽 여백(레이블 거터) 위에 겹쳐 두고 차트를 담는다. */
export function TimelineTrack({ title, children }: TimelineTrackProps) {
  return (
    <section className="relative">
      <h2 className="absolute left-1 top-0 text-xs font-semibold">{title}</h2>
      {children}
    </section>
  );
}
