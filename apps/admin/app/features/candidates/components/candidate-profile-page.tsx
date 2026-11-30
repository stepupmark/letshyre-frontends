import { safeUrl } from "@workspace/api"
import { useParams } from "react-router"
import { useQuery } from "@tanstack/react-query"
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@workspace/ui/components/avatar"
import { Badge } from "@workspace/ui/components/badge"

import { DetailList } from "@/components/detail-list"
import { DetailPage } from "@/components/detail-page"
import { DocumentList } from "@/components/document-viewer"
import { ExternalLink } from "@/components/external-link"
import { SectionCard } from "@/components/section-card"
import { SensitiveValue } from "@/components/sensitive-value"
import { Copyable } from "@/components/copyable"
import { useDocumentTitle } from "@/hooks/use-document-title"
import { formatCurrency, formatDate, initials } from "@/lib/format"

import { candidatesQueries } from "../queries/candidates.queries"
import type { CandidateProfile } from "../schemas/candidates.schema"
import { CandidateDecision } from "./candidate-decision"
import { Empty, Timeline } from "./profile-sections"

function range(start: unknown, end: unknown) {
  return [start, end || "Present"].filter(Boolean).join(" – ")
}

function Profile({ profile }: { profile: CandidateProfile }) {
  const documents = [
    { label: "Resume", url: profile.resume_url },
    { label: "Resignation letter", url: profile.resignation_letter },
    { label: "Experience letter", url: profile.experience_letter },
    { label: "Current offer letter", url: profile.present_offer },
    { label: "Notice period proof", url: profile.notice_period_prof },
  ]

  return (
    <div className="grid gap-4 xl:grid-cols-3">
      <div className="grid h-fit gap-4 xl:col-span-2">
        <SectionCard title="Experience">
          {profile.experience.length ? (
            <Timeline
              items={profile.experience.map((job, index) => ({
                key: `${job.company}-${index}`,
                title: [job.role, job.company].filter(Boolean).join(" at "),
                meta: range(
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
                  range(school.start_year, school.end_year),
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

        <SectionCard title="Projects">
          {profile.projects.length ? (
            <Timeline
              items={profile.projects.map((project, index) => ({
                key: `${project.title}-${index}`,
                title: project.title || "Untitled project",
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
            <p className="text-sm whitespace-pre-line">
              {profile.cover_letter}
            </p>
          </SectionCard>
        )}
      </div>

      <div className="grid h-fit gap-4">
        <SectionCard title="Personal">
          <DetailList
            items={[
              {
                label: "Email",
                value: <Copyable value={profile.email} label="Email" />,
              },
              {
                label: "Phone",
                value: (
                  <Copyable value={profile.phone_number} label="Phone number" />
                ),
              },
              {
                label: "Date of birth",
                value: profile.dob && formatDate(profile.dob),
              },
              { label: "Gender", value: profile.gender },
              { label: "Location", value: profile.location },
              { label: "Address", value: profile.address },
              {
                label: "Aadhaar",
                value: (
                  <SensitiveValue
                    label="Aadhaar"
                    value={profile.aadhar_number}
                  />
                ),
              },
              { label: "Joined", value: formatDate(profile.created_at) },
            ]}
          />
        </SectionCard>

        <SectionCard title="Job preferences">
          <DetailList
            items={[
              { label: "Industry", value: profile.preferred_industry },
              {
                label: "Locations",
                value: profile.preferred_locations.join(", "),
              },
              {
                label: "Current CTC",
                value:
                  profile.current_ctc && formatCurrency(profile.current_ctc),
              },
              {
                label: "Expected CTC",
                value:
                  profile.expected_ctc && formatCurrency(profile.expected_ctc),
              },
              { label: "Notice period", value: profile.notice_period },
              {
                label: "Last company",
                value: profile.present_or_last_working_company,
              },
              {
                label: "Last working day",
                value:
                  profile.last_day_of_working &&
                  formatDate(profile.last_day_of_working),
              },
            ]}
          />
        </SectionCard>

        <SectionCard title="Skills">
          {profile.skills.length ? (
            <div className="flex flex-wrap gap-1.5">
              {profile.skills.map((skill) => (
                <Badge key={skill} variant="secondary">
                  {skill}
                </Badge>
              ))}
            </div>
          ) : (
            <Empty>No skills added.</Empty>
          )}
        </SectionCard>

        <SectionCard title="Documents">
          <DocumentList documents={documents} />
        </SectionCard>
      </div>
    </div>
  )
}

export function CandidateProfilePage() {
  const { id = "" } = useParams()
  const profile = useQuery(candidatesQueries.profile(id))
  useDocumentTitle(
    profile.data && `${profile.data.name || "Unnamed candidate"} · Candidates`
  )
  const data = profile.data

  return (
    <DetailPage
      back={{ to: "/dashboard/candidates", label: "Candidates" }}
      query={profile}
      ready={Boolean(data)}
      title={data?.name || "Unnamed candidate"}
      media={
        <Avatar className="size-14">
          <AvatarImage src={safeUrl(data?.profile_photo) ?? undefined} alt="" />
          <AvatarFallback className="text-foreground">
            {initials(data?.name)}
          </AvatarFallback>
        </Avatar>
      }
      meta={[data?.role, `${data?.profile_completion_score}% complete`]
        .filter(Boolean)
        .join(" · ")}
      actions={data && <CandidateDecision profile={data} />}
    >
      {data && <Profile profile={data} />}
    </DetailPage>
  )
}
