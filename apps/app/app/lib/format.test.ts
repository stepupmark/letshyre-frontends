import { describe, expect, it } from "vitest"

import { formatScore, formatScorePercent } from "./format"

describe("formatScore", () => {
  it("shows a score as sent, without trailing zeros", () => {
    expect(formatScore(24.5, "en")).toBe("24.5")
    expect(formatScore(80, "en")).toBe("80")
    expect(formatScore(24.48, "en")).toBe("24.48")
    expect(formatScorePercent(24.5, "en")).toBe("24.5%")
    expect(formatScorePercent(100, "en")).toBe("100%")
  })
})
