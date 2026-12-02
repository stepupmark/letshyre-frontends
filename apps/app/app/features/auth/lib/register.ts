import type { RegisterAnswers, Role, Stage } from "../types"

export const STAGES = ["about", "email", "mobile", "password"] as const

export const registerFlowName = (role: Role) => `register:${role}`

export const reachable = (stage: Stage, d: Partial<RegisterAnswers>) =>
  ({
    about: true,
    email: Boolean(d.emailKey),
    mobile: Boolean(d.emailVerified),
    password: Boolean(d.emailVerified && d.mobileVerified),
  })[stage]

type Patch = Partial<RegisterAnswers>

// a verification never outlives the answer it checked
const MOBILE_UNVERIFIED: Patch = {
  mobileKey: "",
  mobileSentAt: 0,
  mobileVerified: false,
}

/** A new email code. The number stays filled in but needs a new SMS. */
export const emailCodeSent = (values: {
  name: string
  email: string
  emailKey: string
  emailSentAt: number
}): Patch => ({ ...values, emailVerified: false, ...MOBILE_UNVERIFIED })

export const numberChanged = (): Patch => MOBILE_UNVERIFIED

/**
 * The server takes each code once, so coming back to a step means new codes
 * from there on. Clearing the email key also moves the flow back to "about".
 */
export function revisit(
  stage: Stage,
  d: Partial<RegisterAnswers>
): Patch | null {
  if ((stage === "about" || stage === "email") && d.emailVerified)
    return { emailKey: "", emailVerified: false, ...MOBILE_UNVERIFIED }
  if (stage === "mobile" && d.mobileVerified) return MOBILE_UNVERIFIED
  return null
}

/** Where to send someone whose verification the server no longer accepts. */
export function verificationLost(code: "email" | "mobile" | null): {
  patch: Patch
  stage: Stage
} {
  if (code === "mobile") return { patch: MOBILE_UNVERIFIED, stage: "mobile" }
  return {
    patch: { emailKey: "", emailVerified: false, ...MOBILE_UNVERIFIED },
    stage: "about",
  }
}
