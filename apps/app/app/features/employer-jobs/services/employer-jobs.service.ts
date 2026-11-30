import { apiPath, parseWith, payloadOf, xhrUpload } from "@workspace/api"
import { z } from "zod"

import { api } from "@/lib/api"

import { capitalised } from "../lib/employer-jobs"
import { id, parsedJdSchema } from "../schemas/employer-jobs.schema"
import type { JobStatus } from "../types"

export const setJobStatus = (jobId: string, status: JobStatus) =>
  api.patch(apiPath`user/v1/employer_job_detail/${jobId}/`, {
    status: capitalised(status),
  })

export const updateJob = (jobId: string, payload: Record<string, unknown>) =>
  api.patch(apiPath`user/v1/employer_job_detail/${jobId}/`, payload)

export const deleteJob = (jobId: string) =>
  api.delete(apiPath`user/v1/employer_job_detail/${jobId}/`)

export const createJob = async (form: FormData) =>
  parseWith(
    z.looseObject({ id: id.nullish() }).catch({ id: null }),
    payloadOf(await xhrUpload(api, "user/v1/employer_jobs/", form))
  )

// AI parsing can take longer than the fetch timeout; uploads wait up to two minutes for an answer
export async function parseJd(
  file: File,
  title: string,
  options: { onProgress: (fraction: number) => void; signal: AbortSignal }
) {
  const form = new FormData()
  form.append("file", file)
  form.append("title", title)
  const body = payloadOf(
    await xhrUpload(api, "user/v1/employer_job_jd_ai/parse/", form, options)
  ) as { parse_response?: { flat?: unknown }; parsed_fields?: unknown } | null
  return parseWith(
    parsedJdSchema,
    body?.parse_response?.flat ?? body?.parsed_fields ?? {}
  )
}
