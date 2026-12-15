import { expect, it } from "vitest"

import { experienceText } from "./experience"

it("shows total experience as years.months, and months under a year", () => {
  expect(experienceText("3.6")).toBe("3.6 years")
  expect(experienceText("3.11")).toBe("3.11 years")
  expect(experienceText("3.10")).toBe("3.10 years")
  expect(experienceText("3.50")).toBe("3.5 years")
  expect(experienceText(3.5)).toBe("3.5 years")
  expect(experienceText("0.9")).toBe("9 months")
  expect(experienceText("0.1")).toBe("1 month")
  expect(experienceText("1.0")).toBe("1 year")
  expect(experienceText("0")).toBe("0 years")
  expect(experienceText(null)).toBeNull()
})
