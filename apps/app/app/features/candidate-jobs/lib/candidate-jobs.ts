import type { Job } from "../schemas/candidate-jobs.schema"

// a string employer is the employer's username, so it's only a last resort
export const companyOf = (job: Job) =>
  job.company_name ??
  (typeof job.employer === "string"
    ? job.employer
    : job.employer?.company_name) ??
  null

export const logoOf = (job: Job) =>
  (typeof job.employer === "object"
    ? (job.employer?.kyc?.company_logo ?? job.employer?.company_logo)
    : null) ??
  job.company_logo ??
  null
