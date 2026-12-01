import { DocumentList } from "@/components/document-viewer"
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
  const documents = [
    { label: "Resume", url: profile.resume },
    { label: "Resignation letter", url: profile.resignation_letter },
    { label: "Experience letter", url: profile.experience_letter },
    { label: "Current offer letter", url: profile.present_offer },
    { label: "Notice period proof", url: profile.notice_period_prof },
  ]

  return (
    <>
      <SectionCard title="Experience">
        {profile.experience.length ? (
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
        ) : (
          <Empty>No work experience added.</Empty>
        )}
      </SectionCard>

      <SectionCard title="Education">
        {profile.education.length ? (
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
        ) : (
          <Empty>No education added.</Empty>
        )}
      </SectionCard>

      <SectionCard title="Certifications">
        {profile.certifications.length ? (
          <ul className="list-disc space-y-1 ps-5 text-sm">
            {profile.certifications.map((name, index) => (
              <li key={index}>{name}</li>
            ))}
          </ul>
        ) : (
          <Empty>No certifications added.</Empty>
        )}
      </SectionCard>

      <SectionCard title="Projects">
        {profile.projects.length ? (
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
        ) : (
          <Empty>No projects added.</Empty>
        )}
      </SectionCard>

      {profile.cover_letter && (
        <SectionCard title="Cover letter">
          <p className="text-sm whitespace-pre-line">{profile.cover_letter}</p>
        </SectionCard>
      )}

      <SectionCard title="Skills">
        {profile.skills.length ? (
          <TagList items={profile.skills} />
        ) : (
          <Empty>No skills added.</Empty>
        )}
      </SectionCard>

      <SectionCard title="Documents">
        <DocumentList documents={documents} className="sm:grid-cols-2" />
      </SectionCard>
    </>
  )
}
