import { expect, it } from "vitest"

import { safePath } from "../src/safe-path.ts"

it("follows same-site paths only", () => {
  expect(safePath("/employer/jobs?page=2#applicants")).toBe(
    "/employer/jobs?page=2#applicants"
  )
  for (const bad of [
    "//evil.com",
    "/\\evil.com",
    "/\t/evil.com",
    "/.//evil.com",
    "/x/..//evil.com",
    "/%2e//evil.com",
    "//",
    "//[",
    "https://evil.com",
    "javascript:alert(1)",
    "",
    null,
  ]) {
    expect(safePath(bad)).toBeNull()
  }
})
