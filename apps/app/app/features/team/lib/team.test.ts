import { describe, expect, it } from "vitest"

import type { Member } from "../schemas/team.schema"
import { generatePassword, isActive } from "./team"

const member = (fields: Partial<Member> = {}): Member => ({
  id: "1",
  ...fields,
})

describe("generatePassword", () => {
  it("is 14 characters with no look-alikes", () => {
    for (let i = 0; i < 50; i++) {
      const password = generatePassword()
      expect(password).toHaveLength(14)
      expect(password).toMatch(/^[a-km-zA-HJ-NP-Z2-9]+$/)
    }
  })
})

describe("isActive", () => {
  it("treats a missing status as active and ignores case", () => {
    expect(isActive(member())).toBe(true)
    expect(isActive(member({ status: "HOLD" }))).toBe(false)
  })
})
