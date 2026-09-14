import type { Metadata } from "next";
import { TimelineClient } from "./_components/TimelineClient";

const TITLE = "Safari 타임라인 성능 분석";
const DESCRIPTION = "Safari Web Inspector 타임라인 내보내기 파일을 브라우저에서 바로 분석합니다.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/perf/timeline" },
  // openGraph는 부모 것을 통째로 물려받아 제목이 대문 것이 되므로 페이지별로 다시 지정
  openGraph: { title: `${TITLE} | mummu`, description: DESCRIPTION, url: "/perf/timeline" },
  twitter: { title: `${TITLE} | mummu`, description: DESCRIPTION },
};

export default function TimelinePage() {
  return <TimelineClient />;
}
