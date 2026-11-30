import { apiPath, type Query } from "@workspace/api"
import type { z } from "zod"

import {
  interviewsSchema,
  unlockedPageSchema,
} from "@/features/candidate-unlock/schemas/candidate-unlock.schema"
import { searchPageSchema } from "@/features/candidate-search/schemas/candidate-search.schema"
import {
  invoicesPageSchema,
  quoteSchema,
} from "@/features/billing/schemas/billing.schema"
import {
  ownProfileSchema,
  profileSchema,
  scorecardListSchema,
} from "@/features/candidate/schemas/candidate.schema"
import { sharedLinksPageSchema } from "@/features/candidate/schemas/share.schema"
import { companySchema } from "@/features/company-profile/schemas/company-profile.schema"
import { membersSchema } from "@/features/team/schemas/team.schema"
import { scorecardSchema } from "@/features/candidate/schemas/scorecard.schema"
import { cardsSchema } from "@/features/employer-dashboard/schemas/employer-dashboard.schema"
import {
  jobSchema,
  jobsPageSchema,
} from "@/features/employer-jobs/schemas/employer-jobs.schema"
import { matchesSchema } from "@/features/job-matches/schemas/job-matches.schema"
import { jobsPageSchema as candidateJobsSchema } from "@/features/candidate-jobs/schemas/candidate-jobs.schema"
import { creditsSchema } from "@/lib/credits"
import { industriesSchema } from "@/lib/industries"

export type Asker = "employer" | "candidate"

/** Ids the live check reads from list responses before it asks for one record. */
export interface Ids {
  jobId?: string
  unlockId?: string
  interviewCandidateId?: string
  scorecardId?: string
}

export interface Contract {
  /** The e2e/api fixture the e2e mocks answer with. */
  fixture: string
  schemas: z.ZodType[]
  as: Asker
  /** The live path, or null when asking would change something, or no id was found. */
  path: (ids: Ids) => string | null
  query?: Query
}

const at = (path: string) => () => path

// every schema the app reads a GET response with
export const CONTRACTS: Contract[] = [
  {
    fixture: "payment.v1.employer_credits",
    schemas: [creditsSchema],
    as: "employer",
    path: at("payment/v1/employer_credits/"),
  },
  {
    fixture: "payment.v1.employer.calculate-token-cost",
    schemas: [quoteSchema],
    as: "employer",
    path: at("payment/v1/employer/calculate-token-cost/"),
    query: { tokens: 10 },
  },
  {
    fixture: "payment.v1.credit_purchase_history",
    schemas: [invoicesPageSchema],
    as: "employer",
    path: at("payment/v1/credit_purchase_history/"),
  },
  // every open of a share link spends one of its views, so it is only checked against the fixture
  {
    fixture: "user.v1.public.shared-candidate",
    schemas: [scorecardSchema],
    as: "employer",
    path: () => null,
  },
  {
    fixture: "user.v1.employer_dashboard_cards",
    schemas: [cardsSchema],
    as: "employer",
    path: at("user/v1/employer_dashboard_cards/"),
  },
  {
    fixture: "user.v1.employer_team_members",
    schemas: [membersSchema],
    as: "employer",
    path: at("user/v1/employer_team_members/"),
  },
  {
    fixture: "user.v1.industries.list",
    schemas: [industriesSchema],
    as: "employer",
    path: at("user/v1/industries/list/"),
  },
  {
    fixture: "user.v1.employer_jobs",
    schemas: [jobsPageSchema],
    as: "employer",
    path: at("user/v1/employer_jobs/"),
  },
  {
    fixture: "user.v1.employer_job_detail.101",
    schemas: [jobSchema],
    as: "employer",
    path: ({ jobId }) =>
      jobId ? apiPath`user/v1/employer_job_detail/${jobId}/` : null,
  },
  {
    fixture: "user.v1.employer_job_ai.matching.101",
    schemas: [matchesSchema],
    as: "employer",
    path: ({ jobId }) =>
      jobId ? apiPath`user/v1/employer_job_ai/matching/${jobId}/` : null,
  },
  {
    fixture: "user.v1.employer_candidate_interviews.5",
    schemas: [interviewsSchema],
    as: "employer",
    path: ({ interviewCandidateId: id }) =>
      id ? apiPath`user/v1/employer_candidate_interviews/${id}/` : null,
  },
  {
    fixture: "user.v1.employer_unlock_candidate",
    schemas: [unlockedPageSchema],
    as: "employer",
    path: at("user/v1/employer_unlock_candidate/"),
  },
  {
    fixture: "user.v1.employer_interviewed_candidates_search",
    schemas: [searchPageSchema],
    as: "employer",
    path: at("user/v1/employer_interviewed_candidates_search/"),
  },
  {
    fixture: "user.v1.employer_unlock_candidate.31",
    schemas: [profileSchema],
    as: "employer",
    path: ({ unlockId }) =>
      unlockId ? apiPath`user/v1/employer_unlock_candidate/${unlockId}/` : null,
  },
  {
    fixture: "user.v1.employer_unlock_candidate.31.scorecard",
    schemas: [scorecardSchema],
    as: "employer",
    path: ({ unlockId }) =>
      unlockId
        ? apiPath`user/v1/employer_unlock_candidate/${unlockId}/scorecard/`
        : null,
  },
  {
    fixture: "user.v1.employer_shared_links",
    schemas: [sharedLinksPageSchema],
    as: "employer",
    path: at("user/v1/employer_shared_links/"),
  },
  {
    fixture: "user.v1.employer_profile",
    schemas: [companySchema],
    as: "employer",
    path: at("user/v1/employer_profile/"),
  },
  {
    fixture: "user.v1.candidate_profile",
    schemas: [ownProfileSchema],
    as: "candidate",
    path: at("user/v1/candidate_profile/"),
  },
  {
    fixture: "user.v1.candidate_scorecard",
    schemas: [scorecardListSchema],
    as: "candidate",
    path: at("user/v1/candidate_scorecard/"),
  },
  {
    fixture: "user.v1.candidate_scorecard.9",
    schemas: [scorecardSchema],
    as: "candidate",
    path: ({ scorecardId }) =>
      scorecardId ? apiPath`user/v1/candidate_scorecard/${scorecardId}/` : null,
  },
  {
    fixture: "user.v1.candidate_find_jobs",
    schemas: [candidateJobsSchema],
    as: "candidate",
    path: at("user/v1/candidate_find_jobs/"),
  },
  {
    fixture: "user.v1.candidate_jobs",
    schemas: [candidateJobsSchema],
    as: "candidate",
    path: at("user/v1/candidate_jobs/"),
  },
]
