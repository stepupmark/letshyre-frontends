import { dateTimeFormat } from "@workspace/i18n"
import { useLocale, useTranslation } from "@workspace/i18n/react"
import { useMemo } from "react"

import type { DataTableColumn } from "@/lib/data-table-features"

import type { SendLog } from "../../schemas/send-log.schema"
import { SendStatusBadge } from "./send-status-badge"

export const sentAt = (iso: string, locale: string) =>
  dateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(iso))

// the table needs stable columns, or it rebuilds every row on each render
export function useSendLogColumns(open: (id: string) => void) {
  const { t } = useTranslation("invitations")
  const locale = useLocale()
  return useMemo<DataTableColumn<SendLog>[]>(
    () => [
      {
        id: "email",
        header: t("log.columns.recipient"),
        enableHiding: false,
        cell: ({ row }) => (
          <button
            type="button"
            data-row-open=""
            onClick={() => {
              open(row.original.id)
            }}
            className="max-w-64 truncate rounded-sm text-start font-medium outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {row.original.email}
          </button>
        ),
      },
      {
        id: "subject",
        header: t("log.columns.subject"),
        cell: ({ row }) => (
          <span className="block max-w-80 truncate text-muted-foreground">
            {row.original.subject}
          </span>
        ),
      },
      {
        id: "template",
        header: t("log.columns.template"),
        cell: ({ row }) => (
          <span className="block max-w-56 truncate text-muted-foreground">
            {row.original.template_name ?? t("log.deletedTemplate")}
          </span>
        ),
      },
      {
        id: "status",
        header: t("log.columns.status"),
        enableHiding: false,
        cell: ({ row }) => <SendStatusBadge status={row.original.otp_status} />,
      },
      {
        id: "created_at",
        header: () => (
          <span className="block text-end">{t("log.columns.sent")}</span>
        ),
        enableHiding: false,
        cell: ({ row }) => (
          <time
            dateTime={row.original.created_at}
            className="block text-end whitespace-nowrap text-muted-foreground tabular-nums"
          >
            {sentAt(row.original.created_at, locale)}
          </time>
        ),
      },
    ],
    [t, locale, open]
  )
}
