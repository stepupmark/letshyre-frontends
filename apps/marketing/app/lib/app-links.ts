import type { Locale } from "@workspace/i18n"

import { env } from "./env"

// the app reads ?lang before the cookie, so a reader of /hi arrives in Hindi
const app = (path: string, lang: Locale) => {
  const url = new URL(path, env.VITE_APP_URL)
  url.searchParams.set("lang", lang)
  return url.href
}

/** Every link into the dashboard app (docs/baseline/url-contract.md §3). */
export const appLinks = (lang: Locale) => ({
  logIn: app("/", lang),
  getStarted: app("/", lang),
  employerRegister: app("/employer/register", lang),
  candidateRegister: app("/candidate/register", lang),
  candidateSignIn: app("/candidate/sign-in", lang),
  checkout: (key: string) =>
    app(`/employer/billing?checkout=${encodeURIComponent(key)}`, lang),
})

export type AppLink = Exclude<keyof ReturnType<typeof appLinks>, "checkout">
