import { useParams } from "react-router"
import { useQuery } from "@tanstack/react-query"
import { FileText } from "lucide-react"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"

import { ExternalLink } from "@/components/external-link"
import { DetailList } from "@/components/detail-list"
import { DetailPage } from "@/components/detail-page"
import { SectionCard } from "@/components/section-card"
import { useDocumentTitle } from "@/hooks/use-document-title"
import { formatDate } from "@/lib/format"

import { jobsQueries } from "../queries/jobs.queries"
import type { JobDetail } from "../schemas/jobs.schema"
import { ApprovalBadge, JobStatusBadge } from "./job-badges"
import { JobReview } from "./job-review"

function between(
  min: number | null | undefined,
  max: number | null | undefined,
  unit: string
) {
  if (min == null && max == null) return null
  if (min != null && max != null) return `${min}–${max} ${unit}`
  return `${min ?? max} ${unit}`
}

function Tags({ items }: { items: string[] }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((item) => (
        <Badge key={item} variant="secondary">
          {item}
        </Badge>
      ))}
    </div>
  )
}

function Details({ job }: { job: JobDetail }) {
  const place =
    [job.city, job.state, job.country].filter(Boolean).join(", ") ||
    job.location

  return (
    <div className="grid gap-4 xl:grid-cols-3">
      <div className="grid h-fit gap-4 xl:col-span-2">
        <SectionCard title="Description">
          <p className="text-sm whitespace-pre-line">
            {job.description || "No description."}
          </p>
          {job.jd_file_url && (
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              render={
                <ExternalLink
                  href={job.jd_file_url}
                  fallback={
                    <span className="text-xs text-muted-foreground">
                      Invalid JD link
                    </span>
                  }
                />
              }
            >
              <FileText /> Job description file
            </Button>
          )}
        </SectionCard>
        {job.responsibilities.length > 0 && (
          <SectionCard title="Responsibilities">
            <ul className="list-disc space-y-1 ps-5 text-sm">
              {job.responsibilities.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </SectionCard>
        )}
        {job.questions.length > 0 && (
          <SectionCard title="Screening questions">
            <ol className="list-decimal space-y-1 ps-5 text-sm">
              {job.questions.map((question) => (
                <li key={question}>{question}</li>
              ))}
            </ol>
          </SectionCard>
        )}
      </div>

      <div className="grid h-fit gap-4">
        <SectionCard title="Overview">
          <DetailList
            items={[
              { label: "Location", value: place },
              {
                label: "Work mode",
                value: job.work_mode && (
                  <span className="capitalize">{job.work_mode}</span>
                ),
              },
              {
                label: "Employment",
                value: job.employment_type && (
                  <span className="capitalize">
                    {job.employment_type.replace(/_/g, " ")}
                  </span>
                ),
              },
              { label: "Industry", value: job.industry_type },
              {
                label: "Salary",
                value:
                  between(job.salary_min_lpa, job.salary_max_lpa, "LPA") ??
                  job.salary_range,
              },
              {
                label: "Experience",
                value:
                  between(
                    job.experience_min_years,
                    job.experience_max_years,
                    "years"
                  ) ?? job.experience_required,
              },
              { label: "Openings", value: job.number_of_openings },
              { label: "Education", value: job.minimum_education },
              { label: "Specialisation", value: job.specialization },
              {
                label: "Apply by",
                value:
                  (job.application_deadline || job.deadline) &&
                  formatDate(job.application_deadline || job.deadline),
              },
            ]}
          />
        </SectionCard>
        {job.skills_required.length > 0 && (
          <SectionCard title="Skills">
            <Tags items={job.skills_required} />
          </SectionCard>
        )}
        {job.keywords.length > 0 && (
          <SectionCard title="Keywords">
            <Tags items={job.keywords} />
          </SectionCard>
        )}
      </div>
    </div>
  )
}

export function JobDetailPage() {
  const { id = "" } = useParams()
  const job = useQuery(jobsQueries.detail(id))
  useDocumentTitle(job.data && `${job.data.title || "Untitled job"} · Jobs`)

  const data = job.data

  return (
    <DetailPage
      back={{ to: "/dashboard/jobs", label: "Jobs" }}
      query={job}
      ready={Boolean(data)}
      title={data?.title || "Untitled job"}
      meta={
        data && (
          <>
            <ApprovalBadge status={data.approval} />
            <JobStatusBadge status={data.status} />
            <span>
              Posted {formatDate(data.job_posted_date || data.created_at)}
            </span>
          </>
        )
      }
      actions={
        data && <JobReview jobIds={[data.id]} approval={data.approval} />
      }
    >
      {data && <Details job={data} />}
    </DetailPage>
  )
}
