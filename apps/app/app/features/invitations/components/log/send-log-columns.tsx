import { useLocale, useTranslation } from "@workspace/i18n/react"
import { useMemo } from "react"

import type { DataTableColumn } from "@/lib/data-table-features"
import { formatDate } from "@/lib/date"

import type { SendLog } from "../../schemas/send-log.schema"
import { SendStatusBadge } from "./send-status-badge"

export const sentAt = (iso: string, locale: string) =>
  formatDate(iso, locale, { dateStyle: "medium", timeStyle: "short" }) ?? "—"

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
            className="max-w-40 truncate rounded-sm text-start font-medium outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 lg:max-w-48 2xl:max-w-64"
          >
            {row.original.email}
          </button>
        ),
      },
      {
        id: "subject",
        header: t("log.columns.subject"),
        cell: ({ row }) => (
          <span className="block truncate text-muted-foreground">
            {row.original.subject}
          </span>
        ),
      },
      {
        id: "template",
        header: t("log.columns.template"),
        cell: ({ row }) => (
          <span className="block max-w-28 truncate text-muted-foreground lg:max-w-36 xl:max-w-52">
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
