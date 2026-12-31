import { expect, it } from "vitest"

import { total } from "./total"

it("adds the parts, and has no total when one is missing", () => {
  expect(total([1200, 0, 800])).toBe(2000)
  expect(total([1200, null, 800])).toBeNull()
})
