import { describe, expect, it } from "vitest"

import { importOutcome } from "./import-outcome"

describe("importOutcome", () => {
  it.each([
    [{ added: 3, duplicates: 0, invalid: 0, overflow: 0 }, "all"],
    [{ added: 3, duplicates: 1, invalid: 0, overflow: 0 }, "some"],
    [{ added: 3, duplicates: 0, invalid: 0, overflow: 2 }, "some"],
    [{ added: 0, duplicates: 4, invalid: 1, overflow: 0 }, "noneNew"],
    [{ added: 0, duplicates: 1, invalid: 0, overflow: 5 }, "full"],
  ] as const)("%o is %s", (counts, outcome) => {
    expect(importOutcome(counts)).toBe(outcome)
  })
})
