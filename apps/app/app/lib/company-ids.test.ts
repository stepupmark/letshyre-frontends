import { describe, expect, it } from "vitest"

import { formatUdyam, isLinkedIn, PIN_CODE, UDYAM } from "./company-ids"

describe("company ids", () => {
  it("accepts well-formed PIN codes only", () => {
    expect(PIN_CODE.test("500081")).toBe(true)
    expect(PIN_CODE.test("050081")).toBe(false)
  })

  it("tidies a Udyam number however it was typed", () => {
    for (const typed of [
      "UDYAM-TS-02-0001234",
      "udyam-ts-02-0001234",
      "udyam ts 02 0001234",
      "UDYAMTS020001234",
      "  UDYAM/TS/02/0001234 ",
    ])
      expect(formatUdyam(typed)).toBe("UDYAM-TS-02-0001234")
  })

  it("leaves a malformed Udyam number for the check to reject", () => {
    for (const typed of [
      "UDYAM-TS-02-000123",
      "UDYAM-TS-02-00012345",
      "UDYAN-TS-02-0001234",
      "UDYAM-T5-02-0001234",
      "1234567890123456",
      "DL05A0000001",
    ])
      expect(UDYAM.test(formatUdyam(typed))).toBe(false)
  })

  it("takes linkedin.com and its country hosts, nothing else", () => {
    expect(isLinkedIn("https://in.linkedin.com/company/acme")).toBe(true)
    expect(isLinkedIn("https://linkedin.com.evil.io/company/acme")).toBe(false)
    expect(isLinkedIn("not a url")).toBe(false)
  })
})
