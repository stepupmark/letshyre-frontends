import { accountStore, deviceStore } from "@/lib/storage"

export const SKIP = 10
export const SPEEDS = [0.75, 1, 1.25, 1.5, 1.75, 2] as const

// signed URLs change on every load, the path doesn't
export const positionStore = (src: string) => {
  let path = src
  try {
    path = new URL(src).pathname
  } catch {
    /* not a URL: key on the text itself */
  }
  return accountStore(`recording:${path}`)
}

export const speedStore = deviceStore("recording:speed")

export const parseSpeed = (raw: string | null) => {
  const speed = Number(raw)
  return SPEEDS.find((s) => s === speed) ?? 1
}

/** The next speed up or down the list, staying at either end. */
export const stepSpeed = (speed: number, by: 1 | -1) => {
  const i = SPEEDS.findIndex((s) => s === speed)
  return SPEEDS[Math.min(Math.max(i + by, 0), SPEEDS.length - 1)] ?? 1
}

/** 75 → "1:15", 3725 → "1:02:05". */
export function clock(seconds: number) {
  const total = Math.max(Math.floor(seconds), 0)
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = String(total % 60).padStart(2, "0")
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`
}

/** 75 → "PT1M15S", for a <time> element. */
export function isoDuration(seconds: number) {
  const total = Math.max(Math.floor(seconds), 0)
  return `PT${Math.floor(total / 3600)}H${Math.floor((total % 3600) / 60)}M${total % 60}S`
}

const AMZ_DATE = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z$/

/** When a pre-signed S3 link stops working, in ms since the epoch, or null when it doesn't say. */
export function linkExpiry(src: string): number | null {
  let params: URLSearchParams
  try {
    params = new URL(src).searchParams
  } catch {
    return null
  }

  const date = AMZ_DATE.exec(params.get("X-Amz-Date") ?? "")
  const lasts = Number(params.get("X-Amz-Expires"))
  if (date && Number.isFinite(lasts) && lasts > 0) {
    const [, y, mo, d, h, mi, s] = date
    return Date.parse(`${y}-${mo}-${d}T${h}:${mi}:${s}Z`) + lasts * 1000
  }

  // older SigV2 links carry the end time itself, in seconds
  const until = Number(params.get("Expires"))
  return Number.isFinite(until) && until > 0 ? until * 1000 : null
}

export type Failure = "expired" | "unsupported" | "failed"

// MediaError.MEDIA_ERR_DECODE, spelled out so this runs where MediaError doesn't exist
const MEDIA_ERR_DECODE = 3

const TYPES: Record<string, string> = {
  mp4: "video/mp4",
  m4v: "video/mp4",
  webm: "video/webm",
  mov: "video/quicktime",
}

/** The MIME type a link's file extension suggests, or null when it has none we know. */
export function typeOfLink(src: string) {
  let path = src
  try {
    path = new URL(src).pathname
  } catch {
    /* not a URL: read the text itself */
  }
  const ext = /\.(\w+)$/.exec(path)?.[1]?.toLowerCase()
  return (ext && TYPES[ext]) ?? null
}

export function failureOf({
  code,
  expiry,
  now,
  playable,
}: {
  code: number | undefined
  expiry: number | null
  now: number
  // what canPlayType said about the link's file type, null when the type is unknown
  playable: boolean | null
}): Failure {
  if (expiry !== null && now >= expiry) return "expired"
  if (code === MEDIA_ERR_DECODE || playable === false) return "unsupported"
  return "failed"
}
