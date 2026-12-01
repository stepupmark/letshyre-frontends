import { useTranslation } from "@workspace/i18n/react"
import { MapPin } from "lucide-react"
import { useId, type ReactNode } from "react"

import { linesOf, regionOf } from "../../lib/job-page"
import { type JobDetail } from "../../schemas/candidate-jobs.schema"
import { SkillList } from "../job-parts"

export function JobAbout({ job }: { job: JobDetail }) {
  const { t } = useTranslation("candidateJobs")
  const lines = linesOf(job.description)
  const skills = job.skills_required ?? []

  return (
    <>
      <Section title={t("detail.about")}>
        {lines.length > 1 ? (
          <ul className="flex flex-col gap-2.5 text-sm text-pretty text-muted-foreground">
            {lines.map((line, i) => (
              <li key={i} className="flex gap-3">
                <span
                  aria-hidden="true"
                  className="mt-2 size-1.5 shrink-0 rounded-full bg-foreground/30"
                />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-pretty text-muted-foreground">
            {lines[0] ?? t("detail.noDescription")}
          </p>
        )}
      </Section>

      {skills.length > 0 && (
        <Section title={t("detail.skills")}>
          <SkillList skills={skills} />
        </Section>
      )}

      <WorkPlace job={job} />
    </>
  )
}

function WorkPlace({ job }: { job: JobDetail }) {
  const { t } = useTranslation("candidateJobs")
  const region = regionOf(job)
  const mode = job.work_mode
    ? t(`workModes.${job.work_mode.toLowerCase()}` as "workModes.hybrid", {
        defaultValue: job.work_mode,
      })
    : null
  if (!job.location && !region && !mode) return null

  return (
    <Section title={t("job.where")}>
      <div className="flex items-start gap-3 rounded-lg border p-4">
        <MapPin
          aria-hidden="true"
          className="mt-0.5 size-4 shrink-0 text-muted-foreground"
        />
        <address className="flex min-w-0 flex-col gap-1 text-sm not-italic">
          {mode && <span className="font-medium">{mode}</span>}
          {job.location && (
            <span className="text-pretty wrap-break-word text-muted-foreground">
              {job.location}
            </span>
          )}
          {region && <span className="text-muted-foreground">{region}</span>}
        </address>
      </div>
    </Section>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  const id = useId()
  return (
    <section aria-labelledby={id} className="flex flex-col gap-3">
      <h2 id={id} className="text-base font-semibold">
        {title}
      </h2>
      {children}
    </section>
  )
}
