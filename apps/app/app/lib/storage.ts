import { readSession } from "@workspace/auth"

type Area = "local" | "session"

const ACCOUNT_PREFIX = "account:v1:"

function areaOf(where: Area): Storage | null {
  try {
    return where === "local" ? localStorage : sessionStorage
  } catch {
    return null
  }
}

/** The signed-in account's id, or its lowercased email. */
export function currentOwner() {
  const session = readSession()
  if (session.status !== "signed-in") return null
  const { id, email } = session.user
  if (typeof id === "string" || typeof id === "number") return String(id)
  return typeof email === "string" ? email.toLowerCase() : null
}

export interface Store {
  read: () => string | null
  /** The parsed value, or null when it is missing or isn't JSON. */
  readJson: () => unknown
  /** False when storage is blocked or full; the value then lasts until reload at best. */
  write: (value: string) => boolean
  remove: () => void
}

function storeAt(key: () => string, where: Area): Store {
  const read = () => {
    try {
      return areaOf(where)?.getItem(key()) ?? null
    } catch {
      return null
    }
  }
  return {
    read,
    readJson: () => {
      const raw = read()
      if (raw === null) return null
      try {
        return JSON.parse(raw) as unknown
      } catch {
        return null
      }
    },
    write: (value) => {
      try {
        const area = areaOf(where)
        area?.setItem(key(), value)
        return area !== null
      } catch {
        return false
      }
    },
    remove: () => {
      try {
        areaOf(where)?.removeItem(key())
      } catch {
        /* nothing to remove */
      }
    },
  }
}

/** Kept for this browser whoever is signed in: UI hints, flows before sign-in. */
export const deviceStore = (key: string, where: Area = "local") =>
  storeAt(() => key, where)

/**
 * Kept for the signed-in account (guests share one slot) and dropped with its drafts on sign-out
 * or when another account signs in. `legacyKey` moves a value saved before this helper existed.
 */
export function accountStore(
  key: string,
  { where = "local", legacyKey }: { where?: Area; legacyKey?: string } = {}
): Store {
  const store = storeAt(
    () => `${ACCOUNT_PREFIX}${currentOwner() ?? "guest"}:${key}`,
    where
  )
  if (!legacyKey) return store

  const read = () => {
    const value = store.read()
    if (value !== null) return value
    const legacy = deviceStore(legacyKey, where)
    const old = legacy.read()
    if (old !== null && store.write(old)) legacy.remove()
    return old
  }
  return {
    ...store,
    read,
    readJson: () => {
      const raw = read()
      if (raw === null) return null
      try {
        return JSON.parse(raw) as unknown
      } catch {
        return null
      }
    },
  }
}

/** Removes every account's keys from both storages. */
export function clearAccountStorage() {
  for (const where of ["local", "session"] as const) {
    try {
      const area = areaOf(where)
      if (!area) continue
      const keys = Array.from({ length: area.length }, (_, i) => area.key(i))
      for (const key of keys)
        if (key?.startsWith(ACCOUNT_PREFIX)) area.removeItem(key)
    } catch {
      /* without storage there is nothing to clear */
    }
  }
}
