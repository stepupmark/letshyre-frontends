import { z } from "zod"

import { newPassword, type PasswordText } from "@/lib/password"

export interface PasswordValues {
  password: string
  confirm: string
}

export const newPasswordShape = (t: PasswordText) => ({
  password: newPassword(t),
  confirm: z.string(),
})

export const passwordsMatch = (
  t: PasswordText
): [(v: PasswordValues) => boolean, { message: string; path: string[] }] => [
  (v) => v.password === v.confirm,
  { message: t("validation.passwordsDiffer"), path: ["confirm"] },
]
