import { formatAxisTime, formatSeconds, type LongTask } from "@/features/timeline";

interface TimelineLongTasksProps {
  tasks: LongTask[];
  rangeStart: number;
}

/** 50ms를 초과한 스크립트 작업 상위 목록 — 메인 스레드 블로킹 원인 후보. */
export function TimelineLongTasks({ tasks, rangeStart }: TimelineLongTasksProps) {
  if (tasks.length === 0) {
    return <p className="text-sm text-muted-foreground">50ms를 초과한 스크립트 작업이 없습니다.</p>;
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full text-left text-xs">
        <thead className="border-b border-border text-muted-foreground">
          <tr>
            <th className="px-3 py-2 font-medium">작업</th>
            <th className="w-20 px-3 py-2 text-right font-medium">시작</th>
            <th className="w-20 px-3 py-2 text-right font-medium">소요</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((task) => (
            <tr
              key={`${task.start}-${task.label}`}
              className="border-b border-border last:border-b-0"
            >
              <td className="max-w-0 truncate px-3 py-1.5 font-mono" title={task.label}>
                {task.label}
              </td>
              <td className="px-3 py-1.5 text-right tabular-nums text-muted-foreground">
                {formatAxisTime(task.start - rangeStart)}
              </td>
              <td className="px-3 py-1.5 text-right font-semibold tabular-nums">
                {formatSeconds(task.duration)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
