import { apiPath, parseWith, payloadOf } from "@workspace/api"

import { api } from "@/lib/api"

import { jobDetailSchema } from "../schemas/candidate-jobs.schema"

export const applyForJob = async (jobId: string) =>
  payloadOf(await api.post("user/v1/candidate_jobs/", { job: jobId }))

export const getJob = async (jobId: string) =>
  parseWith(
    jobDetailSchema,
    payloadOf(await api.get(apiPath`user/v1/candidate_job_details/${jobId}/`))
  )
