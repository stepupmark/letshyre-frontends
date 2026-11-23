import { useTranslation } from "@workspace/i18n/react"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import * as m from "motion/react-m"

import { duration, ease } from "@/lib/motion"

import { type ResumeState } from "../../lib/resume-state"
import { EducationHistory, ExperienceHistory } from "./resume-history"
import { RolePicker } from "./role-picker"

export function Found({
  value,
  error,
  onChange,
  onReplace,
}: {
  value: ResumeState
  error?: string
  onChange: (next: ResumeState) => void
  onReplace: () => void
}) {
  const { t } = useTranslation("candidateOnboarding")
  const review = value.review ?? {
    skills: [],
    certifications: [],
    education: [],
    experience: [],
    projects: [],
  }

  return (
    <m.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: duration.base, ease }}
      className="flex flex-col gap-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-muted/60 px-4 py-3 text-sm">
        <span className="min-w-0 text-pretty">
          {t("resume.found", {
            name: value.fileName || t("resume.yourResume"),
          })}
        </span>
        <Button variant="ghost" size="sm" onClick={onReplace}>
          {t("resume.replace")}
        </Button>
      </div>

      <RolePicker value={value} error={error} onChange={onChange} />

      <Skills skills={review.skills} />

      <ExperienceHistory jobs={review.experience} />

      <EducationHistory schools={review.education} />
    </m.div>
  )
}

function Skills({ skills }: { skills: string[] }) {
  const { t } = useTranslation("candidateOnboarding")
  return (
    <section className="flex flex-col gap-3">
      <h3 className="font-medium">{t("resume.skills")}</h3>
      <ul className="flex flex-wrap gap-1.5">
        {skills.map((skill) => (
          <li key={skill}>
            <Badge variant="outline">{skill}</Badge>
          </li>
        ))}
      </ul>
    </section>
  )
}
