import { ExternalLink } from "@/components/external-link"
import { SectionCard } from "@/components/section-card"
import { TagList } from "@/components/tag-list"
import { formatDate } from "@/lib/format"

import type { CandidateProfile } from "../schemas/candidates.schema"
import { Empty, Timeline } from "./profile-sections"

type Year = string | number | null | undefined

// sign-up saves `duration`; only some records carry start and end instead
function period(duration: string | null | undefined, start: Year, end: Year) {
  if (duration) return duration
  if (!start && !end) return null
  return [start, end || "Present"].filter(Boolean).join(" – ")
}

export function CandidateHistory({ profile }: { profile: CandidateProfile }) {
  const empty =
    !profile.cover_letter &&
    [
      profile.experience,
      profile.education,
      profile.certifications,
      profile.projects,
      profile.skills,
    ].every((items) => !items.length)

  if (empty)
    return (
      <SectionCard title="Background">
        <Empty>No experience, education or skills added yet.</Empty>
      </SectionCard>
    )

  return (
    <>
      {profile.experience.length > 0 && (
        <SectionCard title="Experience">
          <Timeline
            items={profile.experience.map((job, index) => ({
              key: `${job.company}-${index}`,
              title: [job.role, job.company].filter(Boolean).join(" at "),
              meta: period(
                job.duration,
                job.start_date && formatDate(job.start_date),
                job.end_date && formatDate(job.end_date)
              ),
              body: job.description,
            }))}
          />
        </SectionCard>
      )}

      {profile.education.length > 0 && (
        <SectionCard title="Education">
          <Timeline
            items={profile.education.map((school, index) => ({
              key: `${school.institution}-${index}`,
              title: school.institution || "Institution",
              meta: [
                [school.degree ?? school.level, school.field ?? school.stream]
                  .filter(Boolean)
                  .join(", "),
                period(school.duration, school.start_year, school.end_year),
                school.percentage && `${school.percentage}%`,
              ]
                .filter(Boolean)
                .join(" · "),
            }))}
          />
        </SectionCard>
      )}

      {profile.certifications.length > 0 && (
        <SectionCard title="Certifications">
          <ul className="list-disc space-y-1 ps-5 text-sm">
            {profile.certifications.map((name, index) => (
              <li key={index}>{name}</li>
            ))}
          </ul>
        </SectionCard>
      )}

      {profile.projects.length > 0 && (
        <SectionCard title="Projects">
          <Timeline
            items={profile.projects.map((project, index) => ({
              key: `${project.title}-${index}`,
              title: project.title || project.name || "Untitled project",
              meta: (
                <span className="flex flex-wrap gap-3">
                  {project.tech_stack.join(", ")}
                  <ExternalLink
                    href={project.live_url}
                    className="text-brand-text underline-offset-4 hover:underline"
                  >
                    Live
                  </ExternalLink>
                  <ExternalLink
                    href={project.github_url}
                    className="text-brand-text underline-offset-4 hover:underline"
                  >
                    Source
                  </ExternalLink>
                </span>
              ),
              body: project.description,
            }))}
          />
        </SectionCard>
      )}

      {profile.cover_letter && (
        <SectionCard title="Cover letter">
          <p className="text-sm whitespace-pre-line">{profile.cover_letter}</p>
        </SectionCard>
      )}

      {profile.skills.length > 0 && (
        <SectionCard title="Skills">
          <TagList items={profile.skills} />
        </SectionCard>
      )}
    </>
  )
}
