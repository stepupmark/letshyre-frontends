import type { Member } from "../schemas/team.schema"

export const DEFAULT_TITLE = "Recruiter"

export const isActive = (member: Member) =>
  (member.status ?? "Active").toLowerCase() === "active"

export const nameOf = (member: Member) => {
  const name = member.full_name?.trim()
  if (name) return name
  const email = member.email?.trim()
  return email === "" ? null : (email ?? null)
}

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("")

const SETS = [
  "abcdefghijkmnpqrstuvwxyz",
  "ABCDEFGHJKLMNPQRSTUVWXYZ",
  "23456789",
  "!@#%&*+-?",
]

/** Every index under `size` is equally likely. */
function randomIndex(size: number) {
  const limit = 256 - (256 % size)
  for (;;) {
    const [byte = 0] = crypto.getRandomValues(new Uint8Array(1))
    if (byte < limit) return byte % size
  }
}

/** One character of every kind the password rules ask for, the rest from all of them, shuffled. */
export function generatePassword(length = 14) {
  const all = SETS.join("")
  const out = Array.from({ length }, (_, i) => {
    const set = SETS[i] ?? all
    return set.charAt(randomIndex(set.length))
  })
  for (let i = out.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1)
    ;[out[i], out[j]] = [out[j] ?? "", out[i] ?? ""]
  }
  return out.join("")
}
