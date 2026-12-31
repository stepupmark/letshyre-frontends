import { Link } from "react-router"

import type { DataTableColumn } from "@/components/data-table/features"
import { StatusBadge, type StatusTone } from "@/components/status-badge"
import { Copyable } from "@/components/copyable"
import { ExactTime } from "@/components/relative-time"
import { formatCurrency, formatNumber } from "@/lib/format"

import { type Payment } from "../schemas/payments.schema"

const statusTone: Record<string, StatusTone> = {
  success: "success",
  pending: "warning",
  created: "warning",
  failed: "danger",
}

export const columns: DataTableColumn<Payment>[] = [
  {
    id: "employer",
    header: "Employer",
    cell: ({ row }) => (
      <div className="flex flex-col">
        {row.original.employeer_id ? (
          <Link
            to={`/dashboard/employers/${row.original.employeer_id}`}
            className="font-medium text-brand-text underline-offset-4 hover:underline"
          >
            {row.original.employeer || "Unnamed"}
          </Link>
        ) : (
          <span className="font-medium">{row.original.employeer ?? "—"}</span>
        )}
        <span className="text-xs text-muted-foreground max-lg:whitespace-normal">
          {row.original.company}
        </span>
      </div>
    ),
  },
  {
    id: "amount",
    meta: {
      align: "end",
    },
    header: "Without GST",
    cell: ({ row }) => (
      <span className="font-medium tabular-nums">
        {formatCurrency(row.original.amount_paid, row.original.currency)}
      </span>
    ),
  },
  {
    id: "total",
    meta: {
      align: "end",
    },
    header: "With GST",
    cell: ({ row }) => (
      <span className="tabular-nums">
        {formatCurrency(row.original.total_with_gst, row.original.currency)}
      </span>
    ),
  },
  {
    id: "credits",
    meta: {
      align: "end",
      priority: "low",
    },
    header: "Credits",
    cell: ({ row }) => formatNumber(row.original.tokens_credited),
  },
  {
    id: "status",
    header: "Status",
    cell: ({ row }) => (
      <StatusBadge
        tone={
          statusTone[row.original.payment_status.toLowerCase()] ?? "neutral"
        }
      >
        {row.original.payment_status.toLowerCase() === "created"
          ? "Pending"
          : row.original.payment_status}
      </StatusBadge>
    ),
  },
  {
    id: "order",
    meta: {
      priority: "low",
    },
    header: "Order ID",
    cell: ({ row }) => (
      <Copyable
        value={row.original.payment_order_id}
        label="Order ID"
        className="font-mono text-xs text-muted-foreground"
      />
    ),
  },
  {
    id: "date",
    header: "Date",
    cell: ({ row }) => <ExactTime value={row.original.created_at} />,
  },
]
