import { describe, expect, it } from "vitest"

import { formatExperience, yearsFromApi } from "./experience"

describe("yearsFromApi", () => {
  it("reads years.months", () => {
    expect(yearsFromApi("1.10")).toBeCloseTo(1 + 10 / 12)
    expect(yearsFromApi("2.06")).toBe(2.5)
    expect(yearsFromApi("3")).toBe(3)
    expect(yearsFromApi(1.1)).toBeCloseTo(1 + 10 / 12)
  })

  it("treats an impossible month count as decimal years", () => {
    expect(yearsFromApi("4.50")).toBe(4.5)
  })

  it("returns null for missing or malformed values", () => {
    expect(yearsFromApi(null)).toBeNull()
    expect(yearsFromApi("")).toBeNull()
    expect(yearsFromApi("abc")).toBeNull()
  })
})

describe("formatExperience", () => {
  it("writes years and months, leaving out a zero part", () => {
    expect(formatExperience(1 + 10 / 12, "en")).toBe("1 year, 10 months")
    expect(formatExperience(2, "en")).toBe("2 years")
    expect(formatExperience(0.5, "en")).toBe("6 months")
  })

  it("returns null under a month", () => {
    expect(formatExperience(0, "en")).toBeNull()
  })
})
