import { describe, expect, it } from "vitest"

import type { RegisterAnswers } from "../types"
import {
  emailCodeSent,
  numberChanged,
  reachable,
  revisit,
  verificationLost,
} from "./register"

const verified: RegisterAnswers = {
  name: "Priya",
  draftEmail: "priya@acme.in",
  email: "priya@acme.in",
  emailKey: "email-key",
  emailSentAt: 1,
  emailVerified: true,
  phone: "9876543210",
  mobileKey: "mobile-key",
  mobileSentAt: 2,
  mobileVerified: true,
  done: false,
}

const apply = (patch: Partial<RegisterAnswers>) => ({ ...verified, ...patch })

describe("register answers", () => {
  it("makes a new email code redo the mobile check but keeps the number", () => {
    const next = apply(
      emailCodeSent({
        name: "Priya",
        email: "priya@new.in",
        emailKey: "new-key",
        emailSentAt: 3,
      })
    )
    expect(next).toMatchObject({
      emailVerified: false,
      phone: "9876543210",
      mobileKey: "",
      mobileVerified: false,
    })
    expect(reachable("mobile", next)).toBe(false)
    expect(reachable("password", next)).toBe(false)
  })

  it("makes a changed number unverified, so the password step is closed", () => {
    const next = apply(numberChanged())
    expect(next.mobileVerified).toBe(false)
    expect(reachable("password", next)).toBe(false)
    expect(reachable("mobile", next)).toBe(true)
  })

  it("sends a lost mobile check back to the mobile step only", () => {
    const mobile = verificationLost("mobile")
    expect(mobile.stage).toBe("mobile")
    expect(apply(mobile.patch).emailVerified).toBe(true)

    const unknown = verificationLost(null)
    expect(unknown.stage).toBe("about")
    expect(apply(unknown.patch)).toMatchObject({
      emailVerified: false,
      mobileVerified: false,
    })
  })

  it("asks for new codes when coming back, since each is taken once", () => {
    const toEmail = apply(revisit("email", verified) ?? {})
    expect(reachable("email", toEmail)).toBe(false)
    expect(toEmail.mobileVerified).toBe(false)

    const toMobile = apply(revisit("mobile", verified) ?? {})
    expect(toMobile).toMatchObject({ emailVerified: true, mobileKey: "" })
    expect(revisit("password", verified)).toBeNull()
  })
})
