import { z } from "zod"

import { companyKycSchema } from "@/lib/company-kyc"
import { count, envelope, id, num, paginated } from "@/lib/schemas"

const employerSchema = z.object({
  id,
  user_name: z.string().nullish(),
  email: z.string().nullish(),
  phone_number: z.string().nullish(),
  role: z.string().nullish(),
  job_posts: count,
  employer_kyc: companyKycSchema.nullish(),
})

const employerSummarySchema = z.object({
  total_employees: num,
  today_registerations: num,
  completed_kycs: num,
  in_completed_kycs: num,
  pending_kycs: num,
  verified_kycs: num,
})

export const employersResponseSchema = envelope(paginated(employerSchema))
export const employerResponseSchema = envelope(employerSchema)
export const employerSummaryResponseSchema = envelope(employerSummarySchema)

export type Employer = z.infer<typeof employerSchema>
