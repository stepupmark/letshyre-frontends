import { ROLE_SIGN_IN, ROLES, type Role } from "@workspace/auth"
import { href } from "react-router"

import { deviceStore } from "@/lib/storage"

/** Who an auth page is for. The copy calls candidates job seekers. */
export type Audience = "employer" | "candidate"

export const ROLE_OF = {
  employer: ROLES.employer,
  candidate: ROLES.candidate,
} as const satisfies Record<Audience, Role>

export const audienceFromPath = (pathname: string): Audience | null =>
  pathname.startsWith("/employer/")
    ? "employer"
    : pathname.startsWith("/candidate/")
      ? "candidate"
      : null

export const signInPath = (audience: Audience | null) =>
  audience ? ROLE_SIGN_IN[ROLE_OF[audience]] : href("/")

export const REGISTER_PATH = {
  employer: href("/employer/register"),
  candidate: href("/candidate/register"),
} as const satisfies Record<Audience, string>

const last = deviceStore("lastSignIn")

/** The side this device last signed in on, so the picker can lead with it. */
export function lastAudience(): Audience | null {
  const value = last.read()
  return value === "employer" || value === "candidate" ? value : null
}

export function rememberAudience(audience: Audience) {
  last.write(audience)
}
