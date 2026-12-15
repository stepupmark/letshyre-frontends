import type { Tone } from "@/components/status-badge"

const STATUSES = {
  applied: "neutral",
  shortlisted: "info",
  selected: "success",
  hired: "success",
  rejected: "danger",
} as const satisfies Record<string, Tone>

type ApplicantStatus = keyof typeof STATUSES

// the API sends "Applied", "SHORTLISTED" or nothing before a decision
export function statusOf(raw: string | null | undefined) {
  const text = raw?.trim() ?? ""
  const key = text ? text.toLowerCase() : "applied"
  return key in STATUSES
    ? { key: key as ApplicantStatus, tone: STATUSES[key as ApplicantStatus] }
    : { key: null, tone: "neutral" as const, text }
}
