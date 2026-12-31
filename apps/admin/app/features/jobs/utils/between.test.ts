import { expect, it } from "vitest"

import { between } from "./between"

it("says which end of a range is open", () => {
  expect(between(5, 8, "LPA")).toBe("5–8 LPA")
  expect(between(5, null, "LPA")).toBe("From 5 LPA")
  expect(between(null, 8, "LPA")).toBe("Up to 8 LPA")
  expect(between(0, 2, "years")).toBe("0–2 years")
  expect(between(null, undefined, "LPA")).toBeNull()
})
