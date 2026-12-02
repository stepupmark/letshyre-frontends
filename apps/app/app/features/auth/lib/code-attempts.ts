import type { AuthErrorKey } from "./errors"

export const MAX_TRIES = 5

type CodeError = AuthErrorKey | "code.incomplete"

export interface Attempts {
  code: string
  /** the last code sent for checking, so the same one isn't sent twice */
  tried: string | null
  failures: number
  error: CodeError | null
  resent: boolean
}

export type AttemptAction =
  | { type: "typed"; code: string }
  | { type: "incomplete" }
  | { type: "submitted"; code: string }
  | { type: "rejected"; error: AuthErrorKey }
  | { type: "resent" }
  | { type: "resendFailed"; error: AuthErrorKey }

export const initialAttempts: Attempts = {
  code: "",
  tried: null,
  failures: 0,
  error: null,
  resent: false,
}

export const isLocked = (state: Attempts) => state.failures >= MAX_TRIES

export function attempts(state: Attempts, action: AttemptAction): Attempts {
  switch (action.type) {
    case "typed":
      return {
        ...state,
        code: action.code,
        error:
          state.error === "errors.otpIncorrect" ||
          state.error === "code.incomplete"
            ? null
            : state.error,
      }
    case "incomplete":
      return { ...state, error: "code.incomplete" }
    case "submitted":
      return { ...state, tried: action.code, error: null, resent: false }
    case "rejected":
      return action.error === "errors.otpIncorrect"
        ? {
            ...state,
            code: "",
            error: action.error,
            failures: state.failures + 1,
          }
        : { ...state, error: action.error }
    case "resent":
      return { ...initialAttempts, resent: true }
    case "resendFailed":
      return { ...state, error: action.error }
  }
}
