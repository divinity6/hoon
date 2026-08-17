import type { Metadata } from "next";
import { TimelineClient } from "./_components/TimelineClient";

export const metadata: Metadata = {
  title: "Safari 타임라인 성능 분석",
  description: "Safari Web Inspector 타임라인 내보내기 파일을 브라우저에서 바로 분석합니다.",
};

export default function TimelinePage() {
  return <TimelineClient />;
}
