import { z } from "zod"

import { envelope, id, paginated } from "@/lib/schemas"

const text = z.string().nullish()
const num = z.number().nullish()
const list = <T extends z.ZodType>(item: T) =>
  z
    .array(item)
    .nullish()
    .transform((value) => value ?? [])
const count = z
  .number()
  .nullish()
  .transform((value) => value ?? 0)

export const JOB_STATUSES = ["open", "paused", "closed"] as const
const jobSchema = z.object({
  id,
  title: text,
  company_name: text,
  employer_name: text,
  applications_count: count,
  employment_type: text,
  industry_type: text,
  created_at: z.string(),
  status: text,
})

const jobDetailSchema = z.object({
  id,
  title: text,
  description: text,
  jd_file_url: text,
  responsibilities: list(z.string()),
  number_of_openings: num,
  location: text,
  city: text,
  state: text,
  country: text,
  work_mode: text,
  employment_type: text,
  industry_type: text,
  salary_range: text,
  salary_min_lpa: num,
  salary_max_lpa: num,
  experience_required: text,
  experience_min_years: num,
  experience_max_years: num,
  skills_required: list(z.string()),
  minimum_education: text,
  specialization: text,
  questions: list(z.string()),
  keywords: list(z.string()),
  application_deadline: text,
  deadline: text,
  status: text,
  job_posted_date: text,
  created_at: text,
})

const jobsSummarySchema = z.object({
  total_post_jobs: count,
  today_job_posts: count,
})

export const jobsResponseSchema = envelope(paginated(jobSchema))
export const jobDetailResponseSchema = envelope(jobDetailSchema)
export const jobsSummaryResponseSchema = envelope(jobsSummarySchema)

export type Job = z.infer<typeof jobSchema>
export type JobDetail = z.infer<typeof jobDetailSchema>
export interface JobsFilters {
  page: number
  search?: string
  status?: string
  from_date?: string
  end_date?: string
}
