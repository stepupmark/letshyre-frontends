import { z } from "zod"

export interface PasswordValues {
  password: string
  confirm: string
}

export const PASSWORD_MIN = 8
export const PASSWORD_MAX = 24

const length = (password: string) => Array.from(password).length

export const PASSWORD_RULES = {
  length: (p: string) => length(p) >= PASSWORD_MIN && length(p) <= PASSWORD_MAX,
  upper: (p: string) => /\p{Lu}/u.test(p),
  lower: (p: string) => /\p{Ll}/u.test(p),
  number: (p: string) => /\p{N}/u.test(p),
  // Combining marks are part of letters in scripts like Devanagari, not symbols.
  symbol: (p: string) => /[^\p{L}\p{M}\p{N}\s]/u.test(p),
}

export type PasswordRule = keyof typeof PASSWORD_RULES

const COMMON =
  /^(password|passw0rd|qwerty|letmein|welcome|admin|iloveyou|abc123|123456|111111|letshyre)/i

type Translate = (
  key:
    | "validation.passwordMin"
    | "validation.passwordMax"
    | "validation.passwordUpper"
    | "validation.passwordLower"
    | "validation.passwordNumber"
    | "validation.passwordSymbol"
    | "validation.passwordCommon"
    | "validation.passwordsDiffer"
) => string

export const newPasswordShape = (t: Translate) => ({
  password: z
    .string()
    .refine((p) => length(p) >= PASSWORD_MIN, t("validation.passwordMin"))
    .refine((p) => length(p) <= PASSWORD_MAX, t("validation.passwordMax"))
    .refine(PASSWORD_RULES.upper, t("validation.passwordUpper"))
    .refine(PASSWORD_RULES.lower, t("validation.passwordLower"))
    .refine(PASSWORD_RULES.number, t("validation.passwordNumber"))
    .refine(PASSWORD_RULES.symbol, t("validation.passwordSymbol"))
    .refine((p) => !COMMON.test(p), t("validation.passwordCommon")),
  confirm: z.string(),
})

export const passwordsMatch = (
  t: Translate
): [(v: PasswordValues) => boolean, { message: string; path: string[] }] => [
  (v) => v.password === v.confirm,
  { message: t("validation.passwordsDiffer"), path: ["confirm"] },
]
