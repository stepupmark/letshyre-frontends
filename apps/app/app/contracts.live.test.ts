// @vitest-environment node
import { createHttpClient, payloadOf, type HttpClient } from "@workspace/api"
import { beforeAll, describe, expect, test } from "vitest"

import { CONTRACTS, type Asker, type Ids } from "./contracts"

// Runs only when CI's nightly contract job sets these: the schemas against a real API, read-only,
// signed in as one test employer and one test candidate.
const env = process.env
const API = env.CONTRACT_API
const LOGINS: Record<Asker, [string | undefined, string | undefined]> = {
  employer: [env.CONTRACT_EMPLOYER_EMAIL, env.CONTRACT_EMPLOYER_PASSWORD],
  candidate: [env.CONTRACT_CANDIDATE_EMAIL, env.CONTRACT_CANDIDATE_PASSWORD],
}

// the API only takes its session cookie from the app's origin
const ORIGIN = "https://app.letshyre.ai"

async function signIn(asker: Asker): Promise<HttpClient> {
  const [email, password] = LOGINS[asker]
  if (!API || !email || !password)
    throw new Error(`Set CONTRACT_API and the ${asker} email and password`)
  const response = await fetch(new URL("user/v1/login_cookie/", API), {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: ORIGIN },
    body: JSON.stringify({ email, password }),
  })
  payloadOf(await response.json())
  const cookie = response.headers
    .getSetCookie()
    .map((line) => line.split(";")[0])
    .join("; ")
  if (!response.ok || !cookie)
    throw new Error(`${asker} login failed with ${String(response.status)}`)
  return createHttpClient({
    baseUrl: API,
    fetch: (input, init) => {
      const headers = new Headers(init?.headers)
      headers.set("Cookie", cookie)
      headers.set("Origin", ORIGIN)
      return fetch(input, { ...init, headers })
    },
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

  test.each(CONTRACTS.map((contract) => [contract.fixture, contract] as const))(
    "%s still answers in the shape the app reads",
    async (_name, { schemas, as, path, query }) => {
      const target = path(ids)
      // a record the test accounts don't have, or a read that would change something
      if (!target) return
      const json = payloadOf(await clients[as].get(target, { query }))
      for (const schema of schemas) {
        const parsed = schema.safeParse(json)
        expect(parsed.error?.issues ?? []).toEqual([])
      }
    },
    30_000
  )
})
