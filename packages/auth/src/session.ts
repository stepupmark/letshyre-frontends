// Same localStorage keys as the legacy app, so people stay signed in across the switch.
const KEYS = {
  access: "accessToken",
  refresh: "refreshToken",
  user: "user",
  csrf: "csrfToken",
  refreshedAt: "refreshedAt",
} as const

const CHAT_PREFIX = "chat:v1:"
const PUBLIC_CHAT = `${CHAT_PREFIX}public`

export const ROLES = {
  employer: "Employer",
  candidate: "Candidate",
  admin: "Admin",
} as const
export type Role = (typeof ROLES)[keyof typeof ROLES]

export interface User {
  role: Role
  is_profile_completed?: boolean
  [key: string]: unknown
}

export type Session =
  { status: "guest" } | { status: "signed-in"; role: Role; user: User }

const GUEST: Session = { status: "guest" }
export const isRole = (value: unknown): value is Role =>
  (Object.values(ROLES) as unknown[]).includes(value)

function store(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage
  } catch {
    return null
  }
}

// storage can throw when blocked or full; a failed write just means no session
function read(key: string) {
  try {
    return store()?.getItem(key) ?? null
  } catch {
    return null
  }
}
function write(key: string, value: string) {
  try {
    store()?.setItem(key, value)
  } catch {
    /* empty */
  }
}
function remove(key: string) {
  try {
    store()?.removeItem(key)
  } catch {
    /* empty */
  }
}

export const getAccessToken = () => read(KEYS.access)
export const getRefreshToken = () => read(KEYS.refresh)
export const hasLegacyTokens = () =>
  read(KEYS.access) !== null || read(KEYS.refresh) !== null

export const getCsrfToken = () => read(KEYS.csrf)
export function saveCsrfToken(token: unknown) {
  if (typeof token === "string" && token) write(KEYS.csrf, token)
}

/** Shared by tabs, so a request sent before another tab's refresh just retries. */
export const lastRefreshAt = () => Number(read(KEYS.refreshedAt) ?? 0)
export const markRefreshed = () => {
  write(KEYS.refreshedAt, String(Date.now()))
}

const listeners = new Set<() => void>()
const notify = () => {
  for (const listener of listeners) listener()
}

export function saveTokens(access: string, refresh?: string) {
  write(KEYS.access, access)
  if (refresh) write(KEYS.refresh, refresh)
  notify()
}

/** Refresh tokens live under their own key, never inside the user record. */
function withoutTokens(record: Record<string, unknown>) {
  const {
    refresh_token: _r,
    refresh: _rr,
    access_token: _a,
    access: _aa,
    token: _t,
    csrf_token: _c,
    ...user
  } = record
  return user
}

export function saveUser(record: Record<string, unknown>) {
  write(KEYS.user, JSON.stringify(withoutTokens(record)))
  notify()
}

/** Merges into the stored user, e.g. once onboarding is done. */
export function updateUser(patch: Partial<User>) {
  const session = readSession()
  if (session.status === "signed-in") saveUser({ ...session.user, ...patch })
}

let cached: { raw: string | null; session: Session } = {
  raw: null,
  session: GUEST,
}

/** Stable between calls while storage is unchanged, as useSyncExternalStore needs. */
export function readSession(): Session {
  const raw = read(KEYS.user)
  if (raw === cached.raw) return cached.session

  let session = GUEST
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : null
    if (parsed && typeof parsed === "object") {
      const user = withoutTokens(parsed as Record<string, unknown>)
      if (isRole(user.role)) {
        session = { status: "signed-in", role: user.role, user: user as User }
      }
    }
  } catch {
    /* malformed record counts as signed out */
  }
  cached = { raw, session }
  return session
}

/** Removes the auth keys and signed-in chats; drafts and other app storage stay. */
export function clearSession() {
  for (const key of Object.values(KEYS)) remove(key)
  try {
    const chats = window.sessionStorage
    const keys = Array.from({ length: chats.length }, (_, i) => chats.key(i))
    for (const key of keys) {
      if (key?.startsWith(CHAT_PREFIX) && key !== PUBLIC_CHAT)
        chats.removeItem(key)
    }
  } catch {
    /* empty */
  }
  notify()
}

const AUTH_KEYS = new Set<string | null>([
  KEYS.access,
  KEYS.refresh,
  KEYS.user,
  null,
])

/** Fires on changes in this tab and, through the storage event, in every other tab. */
export function subscribe(listener: () => void) {
  listeners.add(listener)
  const onStorage = (event: StorageEvent) => {
    if (AUTH_KEYS.has(event.key)) listener()
  }
  window.addEventListener("storage", onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener("storage", onStorage)
  }
}

const idOf = (raw: string | null): unknown => {
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : null
    return parsed && typeof parsed === "object"
      ? (parsed as Record<string, unknown>).id
      : undefined
  } catch {
    return undefined
  }
}

/** Calls back when another tab signs in as someone else; the cookie is shared, so this tab now acts as them. */
export function onAccountSwitch(callback: () => void) {
  let known = idOf(read(KEYS.user))
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEYS.user && event.key !== null) return
    const next = idOf(read(KEYS.user))
    if (next == null) return
    if (known != null && next !== known) callback()
    known = next
  }
  window.addEventListener("storage", onStorage)
  return () => {
    window.removeEventListener("storage", onStorage)
  }
}
