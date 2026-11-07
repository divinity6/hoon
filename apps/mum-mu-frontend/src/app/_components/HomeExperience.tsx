import { Fragment } from "react";
import { EDUCATION, EXPERIENCES } from "../_constants/profile";

/** 모바일에서는 줄을 띄우고(블록), md 이상에서는 구분자로 이어 붙여 한 문단으로 보인다 — 좁은 화면에서 긴 문단이 숨 가쁘게 읽히는 문제 */
function ResponsiveLines({
  parts,
  separator,
  mobileGap = "paragraph",
}: {
  parts: string[];
  separator: string;
  /** 모바일에서 줄 사이 간격 — 문단(넓게) 또는 목록 줄(좁게) */
  mobileGap?: "paragraph" | "line";
}) {
  return (
    <>
      {parts.map((part, index) => (
        <Fragment key={part}>
          {index > 0 ? <span className="hidden md:inline">{separator}</span> : null}
          <span
            className={
              index > 0
                ? `${mobileGap === "paragraph" ? "mt-3" : "mt-1.5"} block md:mt-0 md:inline`
                : "block md:inline"
            }
          >
            {part}
          </span>
        </Fragment>
      ))}
    </>
  );
}

/** 경력·학력 섹션 — PDF 3쪽(Work experience 타임라인 + Education)을 이력서 기준으로 다시 쓴 것. 데이터는 _constants/profile. */
export function HomeExperience() {
  return (
    <section className="mx-auto max-w-7xl px-[5%] py-20">
      <h2 className="text-3xl font-medium tracking-tight sm:text-4xl">Work experience</h2>

      <ol className="mt-12 space-y-20">
        {EXPERIENCES.map((experience) => (
          <li
            key={experience.company}
            className="grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)]"
          >
            <div>
              <p className="text-sm tabular-nums text-muted-foreground">{experience.period}</p>
              <h3 className="mt-2 text-2xl font-semibold tracking-tight">{experience.company}</h3>
              {experience.note ? (
                <p className="mt-1 text-sm text-muted-foreground">{experience.note}</p>
              ) : null}
              {experience.employment ? (
                <ul className="mt-1 text-sm tabular-nums text-muted-foreground">
                  {experience.employment.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              ) : null}
              <p className="mt-3 text-sm text-foreground/80">{experience.role}</p>
            </div>

            <ol className="space-y-12 border-l border-border pl-6 md:pl-10">
              {experience.projects.map((project) => (
                <li key={project.title}>
                  <h4 className="text-lg font-semibold">{project.title}</h4>
                  <p className="mt-1 text-sm tabular-nums text-muted-foreground">
                    {[project.period, ...project.stack].join(" | ")}
                  </p>
                  <p className="mt-4 leading-relaxed text-foreground/80">
                    <ResponsiveLines parts={project.summary} separator=" " />
                  </p>
                  {project.results.length > 0 ? (
                    <ul className="mt-4 space-y-1.5">
                      {project.results.map((result) => (
                        <li key={result} className="flex gap-2.5 leading-relaxed">
                          <span
                            aria-hidden="true"
                            className="mt-2.5 inline-block h-2 w-2 shrink-0 rounded-full bg-brand"
                          />
                          <span>{result}</span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </li>
              ))}
              {experience.others ? (
                <li>
                  <h4 className="text-lg font-semibold">그 외</h4>
                  <ul className="mt-3 space-y-1.5 text-foreground/80">
                    {experience.others.map((item) => (
                      <li key={Array.isArray(item) ? item[0] : item} className="leading-relaxed">
                        {Array.isArray(item) ? (
                          <ResponsiveLines parts={item} separator=", " mobileGap="line" />
                        ) : (
                          item
                        )}
                      </li>
                    ))}
                  </ul>
                </li>
              ) : null}
            </ol>
          </li>
        ))}
      </ol>

      <h2 className="mt-24 text-3xl font-medium tracking-tight sm:text-4xl">Education</h2>
      <ul className="mt-8 divide-y divide-border">
        {EDUCATION.map((item) => (
          <li
            key={item.name}
            className="grid gap-1 py-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)]"
          >
            <span className="text-sm tabular-nums text-muted-foreground">{item.period}</span>
            <span>{item.name}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
