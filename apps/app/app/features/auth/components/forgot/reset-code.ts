import { authErrorKey } from "../../lib/errors"
import { sendEmailCode } from "../../services/auth.service"

// unknown emails still get a code step, so this page can't reveal who has an account
export const NO_ACCOUNT = "no-account"

export async function sendResetCode(email: string) {
  try {
    return await sendEmailCode({ email, purpose: "Forgot Password" })
  } catch (error) {
    if (authErrorKey(error, "errors.sendFailed") === "errors.emailNotFound")
      return NO_ACCOUNT
    throw error
  }
}
