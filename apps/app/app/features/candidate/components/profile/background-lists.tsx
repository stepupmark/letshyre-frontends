import { useLocale } from "@workspace/i18n/react"
import { cn } from "@workspace/ui/lib/utils"
import {
  Award,
  BriefcaseBusiness,
  CalendarDays,
  FolderGit2,
  GraduationCap,
  type LucideIcon,
} from "lucide-react"
import * as m from "motion/react-m"
import { useId, useState, type ReactNode } from "react"

import { duration, ease } from "@/lib/motion"

import { durationOf, titleOf } from "../../lib/profile-format"

type Text = string | null | undefined
export interface Job {
  role?: Text
  company?: Text
  duration?: Text
  description?: Text
}
export interface School {
  institution?: Text
  degree?: Text
  duration?: Text
}
export interface Project {
  title?: Text
  name?: Text
  description?: Text
}
type Named = Parameters<typeof titleOf>[0]

const keyOf = (...parts: Text[]) => parts.filter(Boolean).join("|")

function Row({
  icon: Icon,
  index,
  rail = false,
  title,
  subtitle,
  meta,
  metaBeside = false,
  children,
}: {
  icon: LucideIcon
  index: number
  rail?: boolean
  title: string
  subtitle?: Text
  meta?: Text
  metaBeside?: boolean
  children?: ReactNode
}) {
  const when = meta && (
    <p className="flex items-center gap-1.5 text-sm text-muted-foreground [&_svg]:size-3.5 [&_svg]:shrink-0">
      <CalendarDays aria-hidden="true" />
      {meta}
    </p>
  )

  return (
    <m.li
      initial={{ opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{
        duration: duration.slow,
        ease,
        delay: Math.min(index, 6) * 0.04,
      }}
      className="group/row relative flex gap-4 pb-7 last:pb-0 print:transform-none! print:opacity-100!"
    >
      {rail && (
        <m.span
          aria-hidden="true"
          initial={{ scaleY: 0 }}
          whileInView={{ scaleY: 1 }}
          viewport={{ once: true }}
          transition={{ duration: duration.slow, ease, delay: 0.12 }}
          className="absolute inset-s-5.5 top-13 bottom-1.5 w-px origin-top bg-border group-last/row:hidden print:transform-none!"
        />
      )}
      <span
        aria-hidden="true"
        className="grid size-11 shrink-0 place-items-center rounded-xl border border-brand/20 bg-brand-muted text-brand-text transition-transform group-hover/row:scale-105 motion-reduce:transition-none [&_svg]:size-5"
      >
        <Icon />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1 pt-0.5">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <p className="min-w-0 text-base font-semibold text-pretty">{title}</p>
          {metaBeside && when}
        </div>
        {subtitle && (
          <p className="text-sm font-medium text-pretty text-brand-text">
            {subtitle}
          </p>
        )}
        {!metaBeside && when}
        {children}
      </div>
    </m.li>
  )
}

export function JobList({ jobs }: { jobs: Job[] }) {
  const locale = useLocale()
  return (
    <ol className="flex flex-col">
      {jobs.map((job, i) => (
        <Row
          key={keyOf(job.role, job.company, job.duration)}
          icon={BriefcaseBusiness}
          index={i}
          rail
          title={job.role ?? "—"}
          subtitle={job.company}
          meta={durationOf(job.duration, locale)}
        >
          {job.description && (
            <p
              dir="auto"
              className="mt-2 text-sm text-pretty text-muted-foreground"
            >
              {job.description}
            </p>
          )}
        </Row>
      ))}
    </ol>
  )
}

export function SchoolList({ schools }: { schools: School[] }) {
  const locale = useLocale()
  return (
    <ol className="flex flex-col">
      {schools.map((school, i) => (
        <Row
          key={keyOf(school.institution, school.degree, school.duration)}
          icon={GraduationCap}
          index={i}
          rail
          title={school.institution ?? "—"}
          subtitle={school.degree}
          meta={durationOf(school.duration, locale)}
          metaBeside
        />
      ))}
    </ol>
  )
}

export function ProjectList({
  projects,
  untitled,
}: {
  projects: Project[]
  untitled: string
}) {
  return (
    <ul className="flex flex-col">
      {projects.map((project, i) => {
        const title = project.title ?? project.name
        return (
          <Row
            key={keyOf(title, project.description)}
            icon={FolderGit2}
            index={i}
            title={title ?? untitled}
          >
            {project.description && (
              <p
                dir="auto"
                className="mt-1 text-sm text-pretty text-muted-foreground"
              >
                {project.description}
              </p>
            )}
          </Row>
        )
      })}
    </ul>
  )
}

export function AwardList({ awards }: { awards: Named[] }) {
  return (
    <ul className="flex flex-col">
      {awards.map(titleOf).map((award, i) => (
        <Row
          key={keyOf(award.title, award.issuer)}
          icon={Award}
          index={i}
          title={award.title}
          subtitle={award.issuer}
        />
      ))}
    </ul>
  )
}

export function SkillList({
  skills,
  limit = Infinity,
  labels,
}: {
  skills: string[]
  limit?: number
  labels?: { more: string; less: string; all: string }
}) {
  const id = useId()
  const [expanded, setExpanded] = useState(false)
  const hidden = skills.length - limit
  const toggles = hidden > 0 && labels

  return (
    <ul id={id} className="flex flex-wrap gap-2">
      {skills.map((skill, i) => (
        <m.li
          key={skill}
          initial={{ opacity: 0, scale: 0.92 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{
            duration: duration.base,
            ease,
            delay: Math.min(i < limit ? i : i - limit, 10) * 0.03,
          }}
          className={cn(
            "print:transform-none! print:opacity-100!",
            toggles && i >= limit && !expanded && "hidden print:block"
          )}
        >
          <span className="inline-flex items-center rounded-lg border bg-background px-3 py-1.5 text-sm font-medium transition-colors hover:border-brand hover:text-brand-text">
            {skill}
          </span>
        </m.li>
      ))}
      {toggles && (
        <li className="print:hidden">
          <button
            type="button"
            aria-expanded={expanded}
            aria-controls={id}
            onClick={() => {
              setExpanded(!expanded)
            }}
            className="inline-flex items-center rounded-lg border border-dashed border-brand/40 px-3 py-1.5 text-sm font-medium text-brand-text transition-colors outline-none hover:border-brand hover:bg-brand-muted focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {expanded ? labels.less : labels.more}
            {!expanded && <span className="sr-only">, {labels.all}</span>}
          </button>
        </li>
      )}
    </ul>
  )
}
