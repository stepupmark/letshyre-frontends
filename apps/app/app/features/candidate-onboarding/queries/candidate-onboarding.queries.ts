import {
  apiPath,
  NetworkError,
  parseWith,
  payloadOf,
  TimeoutError,
} from "@workspace/api"
import { queryOptions } from "@tanstack/react-query"

import { api } from "@/lib/api"

import { fingerprint, type DocumentToCheck } from "../lib/document-check"
import { toResumeStatus } from "../lib/resume-status"
import {
  meSchema,
  reviewSchema,
  skillsSchema,
  statusSchema,
} from "../schemas/candidate-onboarding.schema"
import { verifyDocument } from "../services/candidate-onboarding.service"

export const resumeStatusQuery = (jobId: string) =>
  queryOptions({
    queryKey: ["candidate", "resume-ai", jobId],
    queryFn: async () =>
      toResumeStatus(
        parseWith(
          statusSchema,
          payloadOf(
            await api.get(apiPath`user/v1/candidate_resume_ai/status/${jobId}/`)
          )
        )
      ),
    refetchInterval: (query) =>
      (query.state.data?.kind ?? "pending") === "pending" ? 2000 : false,
    retry: 2,
  })

export const reviewQuery = (jobId: string) =>
  queryOptions({
    queryKey: ["candidate", "resume-review", jobId],
    queryFn: async () => {
      const body = payloadOf(
        await api.get(
          apiPath`user/v1/candidate_resume_ai/review_data/${jobId}/`
        )
      )
      return parseWith(reviewSchema, payloadOf(body) ?? {})
    },
    staleTime: Infinity,
  })

export const skillsQuery = (role: string) =>
  queryOptions({
    queryKey: ["candidate", "skills-for-role", role.toLowerCase()],
    queryFn: async () => {
      const body = parseWith(
        skillsSchema,
        payloadOf(
          await api.post("user/v1/candidate_resume_ai/skills_for_role/", {
            role,
          })
        )
      )
      return body.needs_clarification
        ? { kind: "clarify" as const, roles: body.suggestions ?? [] }
        : { kind: "skills" as const, skills: body.skills ?? [] }
    },
    staleTime: Infinity,
  })

// the API reads the profile with a POST and no body
export const myProfileQuery = () =>
  queryOptions({
    queryKey: ["candidate", "me"],
    queryFn: async () =>
      parseWith(
        meSchema,
        payloadOf(await api.post("user/v1/candidate_profile/"))
      ),
    staleTime: 5 * 60_000,
  })

// each check is an AI call, so a file is checked once and kept for the session
export const documentCheckQuery = (doc: DocumentToCheck) =>
  queryOptions({
    queryKey: [
      "candidate",
      "document-check",
      doc.field,
      // only the proof letter is sent with a type
      doc.field === "present_offer" ? doc.proofType : null,
      fingerprint(doc.file),
    ],
    queryFn: ({ signal }) => verifyDocument(doc, signal),
    staleTime: Infinity,
    gcTime: 30 * 60_000,
    refetchOnWindowFocus: false,
    retry: (count, error) =>
      count < 1 &&
      (error instanceof NetworkError || error instanceof TimeoutError),
  })
