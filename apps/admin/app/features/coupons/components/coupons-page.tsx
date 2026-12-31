import { useState } from "react"
import { Link } from "react-router"
import { useQuery } from "@tanstack/react-query"
import { MoreHorizontal, Pencil, Plus, Tag, Trash2 } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"

import type { DataTableColumn } from "@/components/data-table/features"
import { DataTable } from "@/components/data-table/data-table"
import { ConfirmDialog } from "@/components/feedback/confirm-dialog"
import { ListEmptyState } from "@/components/feedback/list-empty-state"
import { FormDialog } from "@/components/form-dialog"
import { PageHeader } from "@/components/page-header"
import { StatusBadge, type StatusTone } from "@/components/status-badge"
import { formatCurrency, formatDateTime, formatNumber } from "@/lib/format"
import { pageOf, useSearchState } from "@/lib/search-params"

import {
  useDeleteCoupon,
  useUpdateCoupon,
} from "../mutations/use-coupon-mutations"
import { couponsQueries } from "../queries/coupons.queries"
import type { Coupon } from "../schemas/coupons.schema"
import { CouponForm } from "./coupon-form"

function couponStatus(coupon: Coupon): { label: string; tone: StatusTone } {
  const now = Date.now()
  if (now < new Date(coupon.start_date).getTime())
    return { label: "Scheduled", tone: "info" }
  if (now > new Date(coupon.end_date).getTime())
    return { label: "Expired", tone: "neutral" }
  if (coupon.used_count >= coupon.usage_limit)
    return { label: "Used up", tone: "warning" }
  return { label: "Active", tone: "success" }
}

function discountLabel(coupon: Coupon) {
  return coupon.discount_type === "percentage"
    ? `${Number(coupon.discount_value)}% off`
    : `${formatCurrency(coupon.discount_value)} off`
}

interface RowActions {
  onEdit: (coupon: Coupon) => void
  onDelete: (coupon: Coupon) => void
}

function buildColumns({
  onEdit,
  onDelete,
}: RowActions): DataTableColumn<Coupon>[] {
  return [
    {
      id: "code",
      header: "Code",
      cell: ({ row }) => (
        <span className="font-mono font-medium">{row.original.code}</span>
      ),
    },
    {
      id: "discount",
      header: "Discount",
      cell: ({ row }) => discountLabel(row.original),
    },
    {
      id: "usage",
      meta: {
        align: "end",
      },
      header: "Used",
      cell: ({ row }) => (
        <span className="tabular-nums">
          {formatNumber(row.original.used_count)} /{" "}
          {formatNumber(row.original.usage_limit)}
        </span>
      ),
    },
    {
      id: "validity",
      header: "Valid",
      cell: ({ row }) => (
        <div className="flex flex-col text-xs">
          <span>{formatDateTime(row.original.start_date)}</span>
          <span className="text-muted-foreground">
            to {formatDateTime(row.original.end_date)}
          </span>
        </div>
      ),
    },
    {
      id: "status",
      header: "Status",
      cell: ({ row }) => {
        const status = couponStatus(row.original)
        return <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
      },
    },
    {
      id: "actions",
      header: () => <span className="sr-only">Actions</span>,
      meta: { width: 48 },
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={`Actions for ${row.original.code}`}
              />
            }
          >
            <MoreHorizontal />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              onClick={() => {
                onEdit(row.original)
              }}
            >
              <Pencil /> Edit
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              onClick={() => {
                onDelete(row.original)
              }}
            >
              <Trash2 /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ]
}

export function CouponsPage() {
  const [page, setPage] = useSearchState(pageOf)
  const coupons = useQuery(couponsQueries.list(page))
  const update = useUpdateCoupon()
  const remove = useDeleteCoupon()

  const [editing, setEditing] = useState<Coupon | null>(null)
  const [editOpen, setEditOpen] = useState(false)
  const [deleting, setDeleting] = useState<Coupon | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)

  const columns = buildColumns({
    onEdit: (coupon) => {
      update.reset()
      setEditing(coupon)
      setEditOpen(true)
    },
    onDelete: (coupon) => {
      setDeleting(coupon)
      setDeleteOpen(true)
    },
  })

  return (
    <>
      <PageHeader
        title="Coupons"
        description="Discount codes employers can apply at checkout."
        actions={
          <Button
            nativeButton={false}
            render={<Link to="/dashboard/coupons/new" />}
          >
            <Plus /> New coupon
          </Button>
        }
      />
      <DataTable
        columns={columns}
        data={coupons.data?.results}
        pageCount={coupons.data?.total_pages ?? 1}
        totalCount={coupons.data?.count}
        isLoading={coupons.isPending}
        error={coupons.error}
        onRetry={() => void coupons.refetch()}
        getRowId={(row) => row.id}
        page={page}
        onPageChange={(next) => {
          setPage({ page: next })
        }}
        empty={
          <ListEmptyState
            noun="coupons"
            icon={Tag}
            description="Create one to offer a discount at checkout."
            action={
              <Button
                nativeButton={false}
                render={<Link to="/dashboard/coupons/new" />}
              >
                <Plus /> New coupon
              </Button>
            }
          />
        }
      />

      <FormDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        title="Edit coupon"
        description="Changes apply to future checkouts only."
        formId="edit-coupon"
        pending={update.isPending}
        className="sm:max-w-2xl"
      >
        {editing && (
          <CouponForm
            key={editing.id}
            id="edit-coupon"
            error={update.error}
            coupon={editing}
            onSubmit={(payload) => {
              update.mutate(
                { id: editing.id, payload },
                {
                  onSuccess: () => {
                    setEditOpen(false)
                  },
                }
              )
            }}
          />
        )}
      </FormDialog>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={`Delete ${deleting?.code ?? "coupon"}?`}
        description="Employers can no longer use this code. This can't be undone."
        confirmLabel="Delete"
        destructive
        pending={remove.isPending}
        onConfirm={() => {
          if (deleting) remove.mutate(deleting.id)
          setDeleteOpen(false)
        }}
      />
    </>
  )
}
