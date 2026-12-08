import { env } from "./env"

const app = (path: string) => new URL(path, env.VITE_APP_URL).href

/** Every link into the dashboard app (docs/baseline/url-contract.md §3). */
export const APP_LINKS = {
  logIn: app("/"),
  getStarted: app("/"),
  employerRegister: app("/employer/register"),
  candidateRegister: app("/candidate/register"),
  candidateSignIn: app("/candidate/sign-in"),
  checkout: (key: string) =>
    app(`/employer/billing?checkout=${encodeURIComponent(key)}`),
} as const
