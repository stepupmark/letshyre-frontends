import { z } from "zod"

import { companyKycSchema } from "@/lib/company-kyc"
import { envelope, id, num, paginated, text } from "@/lib/schemas"

// keys are required so a renamed field errors instead of showing as empty
const employerRowSchema = z.object({
  id,
  name: z.string().nullable(),
  email: z.string(),
  company_name: z.string().nullable(),
  kyc_status: z.string().nullable(),
  total_jobs_posted: z.number(),
  open_jobs_posted: z.number(),
  created_at: z.string(),
})

const employerSchema = z.object({
  id,
  user_name: z.string().nullable(),
  email: z.string(),
  role: text,
  total_jobs_posted: z.number(),
  open_jobs_posted: z.number(),
  employer_kyc: companyKycSchema.nullable(),
})

const employerSummarySchema = z.object({
  total_employees: num,
  today_registerations: num,
  completed_kycs: num,
  in_completed_kycs: num,
  pending_kycs: num,
  verified_kycs: num,
})

export const employersResponseSchema = envelope(paginated(employerRowSchema))
export const employerResponseSchema = envelope(employerSchema)
export const employerSummaryResponseSchema = envelope(employerSummarySchema)

export type EmployerRow = z.infer<typeof employerRowSchema>
