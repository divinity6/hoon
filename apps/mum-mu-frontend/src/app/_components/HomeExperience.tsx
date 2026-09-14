import { EDUCATION, EXPERIENCES } from "../_constants/profile";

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
              <p className="mt-3 text-sm text-foreground/80">{experience.role}</p>
            </div>

            <ol className="space-y-12 border-l border-border pl-6 md:pl-10">
              {experience.projects.map((project) => (
                <li key={project.title}>
                  <h4 className="text-lg font-semibold">{project.title}</h4>
                  <p className="mt-1 text-sm tabular-nums text-muted-foreground">
                    {[project.period, ...project.stack].join(" | ")}
                  </p>
                  <p className="mt-4 leading-relaxed text-foreground/80">{project.summary}</p>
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
                      <li key={item} className="leading-relaxed">
                        {item}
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
