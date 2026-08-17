import { formatAxisTime, type ScreenshotFrame } from "@/features/timeline";

interface TimelineFilmstripProps {
  frames: ScreenshotFrame[];
  rangeStart: number;
}

/** 기록 중 캡처된 화면 스크린샷을 시간순 필름스트립으로 보여준다. */
export function TimelineFilmstrip({ frames, rangeStart }: TimelineFilmstripProps) {
  if (frames.length === 0) {
    return null;
  }

  return (
    <div className="overflow-x-auto">
      <div className="flex gap-2 pb-2">
        {frames.map((frame) => (
          <figure key={frame.t} className="shrink-0">
            {/* data URL이라 next/image 최적화 대상이 아님 */}
            <img
              src={frame.dataUrl}
              alt={`${formatAxisTime(frame.t - rangeStart)} 시점 화면`}
              className="h-36 w-auto rounded border border-border"
            />
            <figcaption className="mt-1 text-center text-xs tabular-nums text-muted-foreground">
              {formatAxisTime(frame.t - rangeStart)}
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
