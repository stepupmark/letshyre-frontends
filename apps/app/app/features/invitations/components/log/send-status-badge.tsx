import { useTranslation } from "@workspace/i18n/react"
import { CircleAlert } from "lucide-react"

import { StatusBadge } from "@/components/status-badge"

import { sendStatusOf, toneOfSend } from "../../lib/send-status"

export function SendStatusBadge({ status }: { status: string }) {
  const { t } = useTranslation("invitations")
  const kind = sendStatusOf(status)
  return (
    <StatusBadge tone={toneOfSend[kind]}>
      {kind === "failed" && <CircleAlert aria-hidden="true" />}
      {kind === "sent"
        ? t("log.status.sent")
        : kind === "failed"
          ? t("log.status.failed")
          : status}
    </StatusBadge>
  )
}
