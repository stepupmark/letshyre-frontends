// Saves real staging responses as e2e fixtures, with personal data replaced.
// usage: STAGING_API=... STAGING_EMAIL=... STAGING_PASSWORD=... node scripts/capture-fixtures.ts

import { writeFileSync } from "node:fs"

const ENDPOINTS = ["/payment/v1/employer_credits/"]

const {
  STAGING_API: api,
  STAGING_EMAIL: email,
  STAGING_PASSWORD: password,
} = process.env
if (!api || !email || !password) {
  console.error(
    "Set STAGING_API, STAGING_EMAIL and STAGING_PASSWORD (a staging test account)"
  )
  process.exit(1)
}
const login = await fetch(new URL("/user/v1/login_cookie/", api), {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email, password }),
})
const body = (await login.json().catch(() => null)) as {
  data?: { access_token?: unknown }
} | null
const token = body?.data?.access_token
if (!login.ok || typeof token !== "string") {
  console.error(`sign-in failed: ${String(login.status)}`)
  process.exit(1)
}

const PERSONAL =
  /(name|email|phone|mobile|address|photo|logo|url|resume|token)/i

function scrub(value: unknown, key = ""): unknown {
  if (Array.isArray(value)) return value.map((item) => scrub(item, key))
  if (value && typeof value === "object")
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, scrub(v, k)])
    )
  if (typeof value === "string" && PERSONAL.test(key)) return `<${key}>`
  return value
}

for (const path of ENDPOINTS) {
  const response = await fetch(new URL(path, api), {
    headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
  })
  if (!response.ok) {
    console.error(`${path}: ${response.status}`)
    continue
  }
  const file = new URL(
    `../e2e/api/${path.slice(1, -1).replaceAll("/", ".")}.json`,
    import.meta.url
  )
  writeFileSync(
    file,
    `${JSON.stringify(scrub(await response.json()), null, 2)}\n`
  )
  console.log(`saved ${path}`)
}
