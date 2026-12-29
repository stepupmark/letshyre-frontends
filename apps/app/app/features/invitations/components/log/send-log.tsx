import { useLocale, useTranslation } from "@workspace/i18n/react"
import { HttpError } from "@workspace/api"
import {
  PAGE_SIZE,
  readTableParams,
  writeTableParams,
} from "@workspace/api/table-params"
import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { ChevronRight, Send } from "lucide-react"
import { href, useSearchParams } from "react-router"

import { AppLink } from "@/components/app-link"
import { DataTable } from "@/components/data-table"
import { DetailSheet } from "@/components/detail-sheet"
import { EmptyState } from "@/components/empty-state"
import { useDetailParam } from "@/hooks/use-detail-param"
import { buttonLink } from "@/lib/button-link"

import { sendLogsQuery } from "../../queries/templates.queries"
import type { SendLog as Log } from "../../schemas/send-log.schema"
import { EnvelopeArt } from "../art/envelope-art"
import { SendLogDetail } from "./send-log-detail"
import { sentAt, useSendLogColumns } from "./send-log-columns"
import { SendLogSkeleton } from "./send-log-skeleton"
import { SendStatusBadge } from "./send-status-badge"

const rowId = (row: Log) => row.id
const SUBJECT = "subject"

export function SendLog() {
  const { t } = useTranslation("invitations")
  const locale = useLocale()
  const [search, setSearch] = useSearchParams()
  const table = readTableParams(search, { sortable: [] })
  const [openId, setOpenId] = useDetailParam("log")
  const query = useQuery({
    ...sendLogsQuery(table.page, PAGE_SIZE),
    placeholderData: keepPreviousData,
  })
  const columns = useSendLogColumns(setOpenId)
  const rows = query.data?.results
  const index = rows?.findIndex((row) => row.id === openId) ?? -1
  const shown = index >= 0 ? rows?.[index] : undefined
  // a page past the end, from an old link after logs were cleared
  const pastEnd =
    table.page > 1 &&
    query.error instanceof HttpError &&
    query.error.status === 404
  const toPage = (page: number) => {
    setSearch((prev) => writeTableParams(prev, { page }), {
      preventScrollReset: true,
    })
  }

  // shown at once: shaped like the rows, so there's no flash to hide behind a delay
  if (query.isPending) return <SendLogSkeleton />

  return (
    <>
      <DataTable
        columns={columns}
        data={rows}
        total={query.data?.count ?? 0}
        pageCount={query.data?.total_pages}
        getRowId={rowId}
        rowLabel={(row) => row.email}
        label={t("log.title")}
        params={table}
        onParams={(next, replace) => {
          setSearch((prev) => writeTableParams(prev, next), {
            preventScrollReset: true,
            replace,
          })
        }}
        pending={query.isFetching}
        error={query.isError}
        onRetry={() => {
          if (pastEnd) toPage(1)
          else void query.refetch()
        }}
        loadError={{
          title: t("log.errorTitle"),
          body: t("log.errorBody"),
        }}
        keyboard
        fill={SUBJECT}
        empty={
          <EmptyState
            art={<EnvelopeArt />}
            title={t("log.emptyTitle")}
            description={t("log.emptyBody")}
            action={
              <AppLink
                to={href("/employer/invitations/send")}
                className={buttonLink()}
              >
                <Send className="rtl:-scale-x-100" />
                {t("library.send")}
              </AppLink>
            }
          />
        }
        mobileRow={(row) => (
          <button
            type="button"
            onClick={() => {
              setOpenId(row.id)
            }}
            className="flex w-full items-center gap-3 rounded-lg border bg-card p-4 text-start transition-colors active:bg-muted"
          >
            <span className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="flex items-center justify-between gap-2">
                <span className="truncate font-medium">{row.email}</span>
                <SendStatusBadge status={row.otp_status} />
              </span>
              <span className="truncate text-sm text-muted-foreground">
                {row.subject}
              </span>
              <time
                dateTime={row.created_at}
                className="text-xs text-muted-foreground tabular-nums"
              >
                {sentAt(row.created_at, locale)}
              </time>
            </span>
            <ChevronRight
              aria-hidden="true"
              className="size-4 shrink-0 text-muted-foreground rtl:-scale-x-100"
            />
          </button>
        )}
      />

      <DetailSheet
        open={Boolean(shown)}
        onClose={() => {
          setOpenId(null)
        }}
        title={shown?.email}
        description={t("log.detail.description")}
        position={
          rows && index >= 0
            ? { current: index + 1, total: rows.length }
            : undefined
        }
        onPrevious={
          rows && index > 0
            ? () => {
                setOpenId(rows[index - 1]?.id ?? null)
              }
            : undefined
        }
        onNext={
          rows && index >= 0 && index < rows.length - 1
            ? () => {
                setOpenId(rows[index + 1]?.id ?? null)
              }
            : undefined
        }
      >
        {shown && <SendLogDetail log={shown} />}
      </DetailSheet>
    </>
  )
}
