import { useLocale, useTranslation } from "@workspace/i18n/react"
import { CircleAlert } from "lucide-react"
import type { ReactNode } from "react"

import { useServerMessage } from "@/lib/api-error"
import { ErrorText } from "@/components/error-text"

import type { SendLog } from "../../schemas/send-log.schema"
import { sendStatusOf } from "../../lib/send-status"
import { sentAt } from "./send-log-columns"
import { SendStatusBadge } from "./send-status-badge"

export function SendLogDetail({ log }: { log: SendLog }) {
  const { t } = useTranslation("invitations")
  const locale = useLocale()
  const serverMessage = useServerMessage()
  const failed = sendStatusOf(log.otp_status) === "failed"

  return (
    <>
      {failed && (
        <div
          role="note"
          className="flex gap-3 rounded-lg border border-danger/40 bg-danger-muted p-3 text-danger"
        >
          <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <div className="flex min-w-0 flex-col gap-1">
            <p className="font-medium">{t("log.detail.failedTitle")}</p>
            <p className="text-pretty wrap-break-word">
              <ErrorText>
                {log.error_detail
                  ? serverMessage(log.error_detail, t("failure.refused"))
                  : t("log.detail.noReason")}
              </ErrorText>
            </p>
          </div>
        </div>
      )}
      <dl className="flex flex-col gap-4">
        <Fact label={t("log.columns.status")}>
          <SendStatusBadge status={log.otp_status} />
        </Fact>
        <Fact label={t("log.columns.subject")}>
          <span className="text-pretty">{log.subject}</span>
        </Fact>
        <Fact label={t("log.columns.template")}>
          {log.template_name ?? t("log.deletedTemplate")}
        </Fact>
        <Fact label={t("log.columns.sent")}>
          <time dateTime={log.created_at} className="tabular-nums">
            {sentAt(log.created_at, locale)}
          </time>
        </Fact>
      </dl>
    </>
  )
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="wrap-break-word">{children}</dd>
    </div>
  )
}
