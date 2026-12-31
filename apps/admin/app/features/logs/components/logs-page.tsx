import { useQuery } from "@tanstack/react-query"
import { MessageSquare } from "lucide-react"
import { Tabs, TabsList, TabsTrigger } from "@workspace/ui/components/tabs"

import type { DataTableColumn } from "@/components/data-table/features"
import { DataTable } from "@/components/data-table/data-table"
import { ListEmptyState } from "@/components/feedback/list-empty-state"
import { PageHeader } from "@/components/page-header"
import { ExactTime } from "@/components/relative-time"
import { useSearchState } from "@/lib/search-params"

import { logsQueries } from "../queries/logs.queries"
import type { EmailLog, SmsLog } from "../schemas/logs.schema"
import { readLogsParams } from "../search-params"
import { OtpStatusBadge, VerifiedBadge } from "./otp-status-badge"

function statusColumns<T extends EmailLog | SmsLog>(): DataTableColumn<T>[] {
  return [
    {
      id: "status",
      header: "Status",
      cell: ({ row }) => <OtpStatusBadge status={row.original.otp_status} />,
    },
    {
      id: "verified",
      header: "Verified",
      cell: ({ row }) => <VerifiedBadge verified={row.original.is_verified} />,
    },
    {
      id: "sent",
      header: "Sent at",
      cell: ({ row }) => (
        <span className="text-muted-foreground">
          <ExactTime value={row.original.created_at} />
        </span>
      ),
    },
  ]
}

const emailColumns: DataTableColumn<EmailLog>[] = [
  {
    id: "recipient",
    header: "Recipient",
    cell: ({ row }) => (
      <span className="font-medium">{row.original.email}</span>
    ),
  },
  {
    id: "type",
    header: "OTP type",
    cell: ({ row }) => row.original.otp_type ?? "—",
  },
  ...statusColumns<EmailLog>(),
]

const smsColumns: DataTableColumn<SmsLog>[] = [
  {
    id: "phone",
    header: "Phone number",
    cell: ({ row }) => (
      <span className="font-medium tabular-nums">
        {row.original.phone_number}
      </span>
    ),
  },
  ...statusColumns<SmsLog>(),
]

export function LogsPage() {
  const [{ channel, page }, setParams] = useSearchState(readLogsParams)
  const email = useQuery({
    ...logsQueries.email(page),
    enabled: channel === "email",
  })
  const sms = useQuery({
    ...logsQueries.sms(page),
    enabled: channel === "sms",
  })

  const tableProps = {
    page,
    onPageChange: (next: number, options?: { replace: boolean }) => {
      setParams({ page: next }, options)
    },
    empty: (
      <ListEmptyState
        noun="logs"
        icon={MessageSquare}
        description="OTP emails and SMS messages appear here once they're sent."
      />
    ),
    filters: (
      <Tabs
        value={channel}
        onValueChange={(value) => {
          setParams({ channel: value as typeof channel })
        }}
      >
        <TabsList>
          <TabsTrigger value="email">Email</TabsTrigger>
          <TabsTrigger value="sms">SMS</TabsTrigger>
        </TabsList>
      </Tabs>
    ),
  }

  return (
    <>
      <PageHeader
        title="Communication logs"
        description="Outgoing OTP emails and SMS messages, newest first."
      />
      {channel === "email" ? (
        <DataTable
          columns={emailColumns}
          query={email}
          getRowId={(row) => row.id}
          {...tableProps}
        />
      ) : (
        <DataTable
          columns={smsColumns}
          query={sms}
          getRowId={(row) => row.id}
          {...tableProps}
        />
      )}
    </>
  )
}
