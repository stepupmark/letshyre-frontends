import { describe, expect, it } from "vitest"

import { newPassword } from "@/lib/password"

import type { Member } from "../schemas/team.schema"
import { generatePassword, isActive } from "./team"

const member = (fields: Partial<Member> = {}): Member => ({
  id: "1",
  ...fields,
})

describe("generatePassword", () => {
  it("always meets the password rules, with no look-alikes", () => {
    for (let i = 0; i < 50; i++) {
      const password = generatePassword()
      expect(password).toHaveLength(14)
      expect(newPassword((key) => key).safeParse(password).success).toBe(true)
      expect(password).not.toMatch(/[lIO01]/)
    }
  })
})

describe("isActive", () => {
  it("treats a missing status as active and ignores case", () => {
    expect(isActive(member())).toBe(true)
    expect(isActive(member({ status: "HOLD" }))).toBe(false)
  })
})
