import { compactParams, oneOf, pageOf, textOf } from "@/lib/search-params"

import { GENDERS, type CandidateFilters } from "./schemas/candidates.schema"

export function readCandidatesParams(params: URLSearchParams) {
  return {
    page: pageOf(params),
    q: textOf(params, "q"),
    gender: oneOf(params.get("gender"), GENDERS),
    industry: textOf(params, "industry") || null,
    profile: oneOf(params.get("profile"), ["complete", "incomplete"]),
  }
}

export function toCandidateFilters(
  params: ReturnType<typeof readCandidatesParams>
): CandidateFilters {
  return {
    page: params.page,
    ...compactParams({
      search: params.q.trim(),
      gender: params.gender,
      preferred_industry: params.industry,
      is_profile_complete: params.profile
        ? params.profile === "complete"
        : null,
    }),
  }
}
