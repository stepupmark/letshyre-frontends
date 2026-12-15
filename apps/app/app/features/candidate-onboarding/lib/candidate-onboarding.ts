import { joinAddress } from "@/lib/address"
import { toApiYears } from "@/lib/experience"

import type { Review } from "../schemas/candidate-onboarding.schema"
import type { Values } from "../schemas/onboarding-form.schema"
import type { Resume } from "../types"

const YEARS_MONTHS = /^(\d+)(?:\.(\d+))?\s*(?:years?|yrs?)$/i

/** Whole months across every job, from "1.11 years" (years.months) or "2 years 6 months". */
export const monthsOf = (experience: Review["experience"]) =>
  experience.reduce((sum, job) => {
    const text = job.duration.trim()
    const short = YEARS_MONTHS.exec(text)
    if (short) return sum + Number(short[1]) * 12 + Number(short[2] ?? 0)
    const years = /(\d+)\s*year/i.exec(text)?.[1]
    const months = /(\d+)\s*month/i.exec(text)?.[1]
    return sum + Number(years ?? 0) * 12 + Number(months ?? 0)
  }, 0)

/** The multipart body the API expects; it spells "prof" its own way. */
export function profileForm(values: Values, resume: Resume) {
  const form = new FormData()
  const put = (key: string, value: string | Blob | null) => {
    if (value !== null) form.append(key, value)
  }
  put("gender", values.gender)
  put("dob", values.dob)
  put("aadhar_number", values.aadhar_number.replace(/\D/g, ""))
  put("location", values.address_city)
  put("address", joinAddress(values))
  put("profile_photo", values.profile_photo)
  put(
    "present_or_last_working_company",
    values.present_or_last_working_company || null
  )
  put("last_day_of_working", values.last_day_of_working || null)
  put("current_ctc", values.current_ctc)
  put("expected_ctc", values.expected_ctc)
  put("desired_ctc", values.desired_ctc)
  put("preferred_industry", values.preferred_industry)
  put("preferred_locations", JSON.stringify(values.preferred_locations))
  put("resignation_letter", values.resignation_letter ?? null)
  put("experience_letter", values.experience_letter ?? null)
  // a draft restored from before the letter was tied to a proof type can still hold one
  put(
    "notice_period_prof",
    values.notice_period_proof_type ? (values.present_offer ?? null) : null
  )
  put("notice_period_prof_type", values.notice_period_proof_type || null)
  put("resume", resume.file)
  put("resume_id", resume.resumeId)
  put("role", resume.role)
  put("selected_role", resume.role)
  put("role_other_reason", resume.otherReason)
  const { review } = resume
  put("parsed_resume_data", JSON.stringify(review))
  put("education", JSON.stringify(review.education))
  put("experience", JSON.stringify(review.experience))
  put("projects", JSON.stringify(review.projects))
  put("certifications", JSON.stringify(review.certifications))
  put("total_experience_years", toApiYears(monthsOf(review.experience)))
  const byRole: Record<string, number> = {}
  for (const job of review.experience)
    if (job.role) byRole[job.role] = (byRole[job.role] ?? 0) + 1
  put("tech_experience", JSON.stringify(byRole))
  put("profile_completion_score", "100")
  put("is_profile_complete", "true")
  put("is_profile", "true")
  return form
}
