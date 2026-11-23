import { expect, it } from "vitest"

import { yearsOf } from "./candidate-onboarding"

const job = (duration: string) => ({
  role: "",
  company: "",
  description: "",
  duration,
})

it("adds up years and months across jobs, ignoring what it can't read", () => {
  expect(
    yearsOf([job("2 years 6 months"), job("1 Year"), job("8 months")])
  ).toBeCloseTo(4.17, 2)
  expect(yearsOf([job("Jan 2020 – Present")])).toBe(0)
})
