import { describe, expect, it } from "vitest"

import {
  addressOf,
  durationOf,
  lpaOf,
  noticeOf,
  phoneOf,
  placeOf,
} from "./profile-format"

describe("profile formatting", () => {
  it("adds India's code only to bare numbers", () => {
    expect(phoneOf(9876543210)).toBe("+91 9876543210")
    expect(phoneOf("+44 7700 900123")).toBe("+44 7700 900123")
    expect(phoneOf(" ")).toBeNull()
  })

  it("keeps pay to the two decimals the form accepts", () => {
    expect(lpaOf(12)).toBe("12")
    expect(lpaOf(16.5)).toBe("16.5")
    expect(lpaOf(12.345)).toBe("12.35")
  })

  it("reads notice as days, now, or the candidate's own words", () => {
    expect(noticeOf("30")).toEqual({ kind: "days", days: 30 })
    expect(noticeOf(0)).toEqual({ kind: "now" })
    expect(noticeOf("Serving notice")).toEqual({
      kind: "text",
      text: "Serving notice",
    })
    expect(noticeOf(null)).toEqual({ kind: "unknown" })
  })

  it("joins an address stored as parts, once each", () => {
    expect(addressOf({ line: "12 Marine Drive", city: "Kochi", pin: 1 })).toBe(
      "12 Marine Drive, Kochi"
    )
    expect(
      addressOf({ city: "Hyderabad, India", state: "Hyderabad, India" })
    ).toBe("Hyderabad, India")
    expect(addressOf("  ")).toBeNull()
  })

  it("reads years.months as months under a year, keeps the digits from a year up, and leaves real dates alone", () => {
    expect(durationOf("0.2 years", "en")).toBe("2 months")
    expect(durationOf("0.11 years", "en")).toBe("11 months")
    expect(durationOf("0.1 yrs", "en")).toBe("1 month")
    expect(durationOf("1.11 years", "en")).toBe("1.11 years")
    expect(durationOf("2.10 Years", "en")).toBe("2.10 years")
    expect(durationOf("1 year", "en")).toBe("1 year")
    expect(durationOf("Jan 2021 – Present", "en")).toBe("Jan 2021 – Present")
    expect(durationOf("  ", "en")).toBeNull()
  })

  it("spaces out commas in a typed location", () => {
    expect(placeOf("Kondapur,Hyderabad ,  Telangana")).toBe(
      "Kondapur, Hyderabad, Telangana"
    )
    expect(placeOf(" ")).toBeNull()
  })
})
