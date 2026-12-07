import type { Tone } from "@/components/status-badge"

export type SendStatus = "sent" | "failed" | "other"

export const sendStatusOf = (raw: string): SendStatus => {
  const status = raw.trim().toLowerCase()
  if (status === "sent") return "sent"
  if (status === "failed") return "failed"
  return "other"
}

export const toneOfSend: Record<SendStatus, Tone> = {
  sent: "success",
  failed: "danger",
  other: "neutral",
}
