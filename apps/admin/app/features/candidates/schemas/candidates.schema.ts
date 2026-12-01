import { z } from "zod"

import { count, envelope, id, list, num, paginated, text } from "@/lib/schemas"

const yearOrNumber = z.union([z.string(), z.number()]).nullish()

export const GENDERS = ["Male", "Female", "Other"] as const
// AI-read résumés can give a certification as an object
const certification = z
  .union([z.string(), z.looseObject({ name: text, title: text })])
  .transform((item) =>
    typeof item === "string" ? item : (item.name ?? item.title ?? "")
  )

const candidateSchema = z.object({
  id,
  name: text,
  email: text,
  phone_number: text,
  is_profile_complete: z.boolean().nullish(),
  profile_completion_score: count,
  location: text,
  preferred_industry: text,
  gender: text,
  created_at: z.string(),
})

const candidateProfileSchema = z.object({
  id,
  name: text,
  email: text,
  phone_number: text,
  profile_photo: text,
  dob: text,
  gender: text,
  location: text,
  address: text,
  role: text,
  aadhar_number: text,
  education: list(
    z.object({
      institution: text,
      degree: text,
      level: text,
      field: text,
      stream: text,
      duration: text,
      start_year: yearOrNumber,
      end_year: yearOrNumber,
      percentage: yearOrNumber,
    })
  ),
  experience: list(
    z.object({
      company: text,
      role: text,
      duration: text,
      start_date: text,
      end_date: text,
      description: text,
    })
  ),
  projects: list(
    z.object({
      title: text,
      name: text,
      description: text,
      live_url: text,
      github_url: text,
      tech_stack: list(z.string()),
    })
  ),
  certifications: list(certification),
  skills: list(z.string()),
  total_experience_years: yearOrNumber,
  preferred_locations: list(z.string()),
  preferred_industry: text,
  current_ctc: yearOrNumber,
  expected_ctc: yearOrNumber,
  desired_ctc: yearOrNumber,
  notice_period_prof_type: text,
  notice_period_prof: text,
  present_or_last_working_company: text,
  last_day_of_working: text,
  resume: text,
  resignation_letter: text,
  experience_letter: text,
  present_offer: text,
  cover_letter: text,
  profile_completion_score: count,
  created_at: text,
  updated_at: text,
})

const industry = z.object({ value: z.string(), label: z.string() })

// the list has come back under several envelopes
export const industriesSchema = z.preprocess((json) => {
  const body = json as Record<string, unknown> | null
  const data = body?.data as Record<string, unknown> | unknown[] | undefined
  if (Array.isArray(data)) return data
  return data?.results ?? body?.results ?? body?.industries ?? json
}, z.array(industry))

const candidateSummarySchema = z.object({
  total_candidates: num,
  today_registrations: num,
  completed_profiles: num,
  in_completed_profiles: num,
})

export const candidatesResponseSchema = envelope(paginated(candidateSchema))
export const candidateProfileResponseSchema = envelope(candidateProfileSchema)
export const candidateSummaryResponseSchema = envelope(candidateSummarySchema)

export type Candidate = z.infer<typeof candidateSchema>
export type CandidateProfile = z.infer<typeof candidateProfileSchema>
export interface CandidateFilters {
  page: number
  search?: string
  gender?: string
  preferred_industry?: string
  is_profile_complete?: boolean
}
