import { describe, expect, it } from "vitest"

import { suggestEmail } from "./email-typo"

describe("suggestEmail", () => {
  it("fixes near misses of common mail domains", () => {
    expect(suggestEmail("anna@gmial.com")).toBe("anna@gmail.com")
    expect(suggestEmail("anna@gmail.co")).toBe("anna@gmail.com")
    expect(suggestEmail("Anna.R@Hotmal.com")).toBe("Anna.R@hotmail.com")
  })

  it("leaves correct and company domains alone", () => {
    expect(suggestEmail("anna@gmail.com")).toBeNull()
    expect(suggestEmail("priya@acme.in")).toBeNull()
    expect(suggestEmail("priya@mail.com")).toBeNull()
  })
})
