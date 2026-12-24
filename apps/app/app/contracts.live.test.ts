// @vitest-environment node
import { createHttpClient, payloadOf, type HttpClient } from "@workspace/api"
import { afterEach, beforeAll, describe, expect, test, vi } from "vitest"

import { CONTRACTS, type Asker, type Ids } from "./contracts"

// Runs only when CI's nightly contract job sets these: the schemas against a real API, read-only,
// signed in as one test employer and one test candidate.
const env = process.env
const API = env.CONTRACT_API
const LOGINS: Record<Asker, [string | undefined, string | undefined]> = {
  employer: [env.CONTRACT_EMPLOYER_EMAIL, env.CONTRACT_EMPLOYER_PASSWORD],
  candidate: [env.CONTRACT_CANDIDATE_EMAIL, env.CONTRACT_CANDIDATE_PASSWORD],
}

async function signIn(asker: Asker): Promise<HttpClient> {
  const [email, password] = LOGINS[asker]
  if (!API || !email || !password)
    throw new Error(`Set CONTRACT_API and the ${asker} email and password`)
  const guest = createHttpClient({ baseUrl: API })
  const body = payloadOf(
    await guest.post(
      "user/v1/login_cookie/",
      { email, password },
      { auth: false }
    )
  ) as Record<string, unknown>
  const token = body.access_token ?? body.access ?? body.token
  if (typeof token !== "string") throw new Error(`${asker} login gave no token`)
  return createHttpClient({
    baseUrl: API,
    getAuthHeader: () => `Bearer ${token}`,
  })
}

const firstOf = (json: unknown, field: string): string | undefined => {
  const page = payloadOf(json) as {
    results?: Record<string, unknown>[]
  } | null
  const rows = Array.isArray(page)
    ? (page as Record<string, unknown>[])
    : page?.results
  const value = rows?.[0]?.[field]
  return typeof value === "string" || typeof value === "number"
    ? String(value)
    : undefined
}

describe.runIf(API)("the live API", () => {
  const clients = {} as Record<Asker, HttpClient>
  const ids: Ids = {}

  beforeAll(async () => {
    clients.employer = await signIn("employer")
    clients.candidate = await signIn("candidate")
    // a list that fails here fails again in its own test, with its reason
    const list = (client: HttpClient, path: string) =>
      client.get(path).catch(() => null)
    const [jobs, unlocked, search, scorecards] = await Promise.all([
      list(clients.employer, "user/v1/employer_jobs/"),
      list(clients.employer, "user/v1/employer_unlock_candidate/"),
      list(clients.employer, "user/v1/employer_interviewed_candidates_search/"),
      list(clients.candidate, "user/v1/candidate_scorecard/"),
    ])
    ids.jobId = firstOf(jobs, "id")
    ids.unlockId = firstOf(unlocked, "id")
    ids.interviewCandidateId = firstOf(search, "candidate_id")
    ids.scorecardId = firstOf(scorecards, "id")
  }, 60_000)

  afterEach(() => {
    vi.restoreAllMocks()
  })

  test.each(CONTRACTS.map((contract) => [contract.fixture, contract] as const))(
    "%s still answers in the shape the app reads",
    async (_name, { schemas, as, path, query }) => {
      const target = path(ids)
      // a record the test accounts don't have, or a read that would change something
      if (!target) return
      const json = payloadOf(await clients[as].get(target, { query }))
      // rowsOf drops a row it can't read and only logs it, which would pass here
      const dropped = vi
        .spyOn(console, "warn")
        .mockImplementation(() => undefined)
      for (const schema of schemas) {
        const parsed = schema.safeParse(json)
        expect(parsed.error?.issues ?? []).toEqual([])
      }
      expect(dropped.mock.calls).toEqual([])
    },
    30_000
  )
})
