import { useTranslation } from "@workspace/i18n/react"
import { BriefcaseBusiness, GraduationCap, type LucideIcon } from "lucide-react"

import { type Review } from "../../schemas/candidate-onboarding.schema"

interface Entry {
  title: string
  subtitle: string
  when: string
  description?: string
}

export function ExperienceHistory({ jobs }: { jobs: Review["experience"] }) {
  const { t } = useTranslation("candidateOnboarding")
  return (
    <History
      title={t("resume.experience")}
      empty={t("resume.noExperience")}
      icon={BriefcaseBusiness}
      entries={jobs.map((job) => ({
        title: job.role,
        subtitle: job.company,
        when: job.duration,
        description: job.description,
      }))}
    />
  )
}

export function EducationHistory({
  schools,
}: {
  schools: Review["education"]
}) {
  const { t } = useTranslation("candidateOnboarding")
  return (
    <History
      title={t("resume.education")}
      empty={t("resume.noEducation")}
      icon={GraduationCap}
      entries={schools.map((school) => ({
        title: school.degree || school.institution,
        subtitle: school.degree ? school.institution : "",
        when: school.duration,
      }))}
    />
  )
}

function History({
  title,
  empty,
  icon: Icon,
  entries,
}: {
  title: string
  empty: string
  icon: LucideIcon
  entries: Entry[]
}) {
  return (
    <section className="flex flex-col gap-3">
      <h3 className="flex items-center gap-2 font-medium">
        {title}
        {entries.length > 0 && (
          <span className="text-sm font-normal text-muted-foreground tabular-nums">
            {entries.length}
          </span>
        )}
      </h3>
      {entries.length === 0 ? (
        <p className="text-sm text-muted-foreground">{empty}</p>
      ) : (
        <ol className="flex flex-col rounded-lg border p-5">
          {entries.map((entry, i) => (
            <li
              key={i}
              className="group/row relative flex gap-4 pb-7 last:pb-0"
            >
              <span
                aria-hidden="true"
                className="absolute inset-s-4.5 top-11 bottom-2 w-px bg-border group-last/row:hidden"
              />
              <span
                aria-hidden="true"
                className="grid size-9 shrink-0 place-items-center rounded-md border border-brand/20 bg-brand-muted text-brand-text [&_svg]:size-4"
              >
                <Icon />
              </span>
              <div className="flex min-w-0 flex-1 flex-col pt-0.5">
                <div className="flex items-start justify-between gap-4">
                  <p className="text-sm font-semibold text-balance">
                    {entry.title || entry.subtitle}
                  </p>
                  {entry.when && (
                    <span className="shrink-0 rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap text-muted-foreground tabular-nums">
                      {entry.when}
                    </span>
                  )}
                </div>
                {entry.title && entry.subtitle && (
                  <p className="mt-0.5 text-sm text-pretty text-muted-foreground">
                    {entry.subtitle}
                  </p>
                )}
                {entry.description && (
                  <p
                    dir="auto"
                    className="mt-3 max-w-prose text-sm text-pretty whitespace-pre-line text-foreground/80"
                  >
                    {entry.description}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
