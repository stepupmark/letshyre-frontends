import { describe, expect, it } from "vitest"

import { ApiError } from "../src/errors.ts"
import { apiPath } from "../src/path.ts"

describe("apiPath", () => {
  it("keeps an id from the URL inside its own segment", () => {
    expect(apiPath`user/v1/jobs/${42}/`).toBe("user/v1/jobs/42/")
    expect(apiPath`user/v1/jobs/${"../../payment/v1/credits"}/`).toBe(
      "user/v1/jobs/..%2F..%2Fpayment%2Fv1%2Fcredits/"
    )
    expect(apiPath`a/${"x?y#z"}/`).toBe("a/x%3Fy%23z/")
  })

  it("refuses values a URL would read as a step up or none at all", () => {
    for (const value of ["", ".", ".."])
      expect(() => apiPath`user/v1/jobs/${value}/`).toThrow(ApiError)
  })
})
