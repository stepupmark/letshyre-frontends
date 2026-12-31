import { useState } from "react"
import { Link } from "react-router"
import { useQuery } from "@tanstack/react-query"
import { CreditCard, Plus } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Skeleton } from "@workspace/ui/components/skeleton"

import { ConfirmDialog } from "@/components/feedback/confirm-dialog"
import { EmptyState } from "@/components/feedback/empty-state"
import { ErrorState } from "@/components/feedback/error-state"
import { FormDialog } from "@/components/form-dialog"
import { PageHeader } from "@/components/page-header"

import {
  useDeleteGateway,
  useUpdateGateway,
} from "../mutations/use-gateway-mutations"
import { paymentGatewaysQueries } from "../queries/payment-gateways.queries"
import type { Gateway } from "../schemas/payment-gateways.schema"
import { toGatewayFormValues } from "../utils/gateway-values"
import { GatewayCard } from "./gateway-card"
import { GatewayForm } from "./gateway-form"

const addButton = (
  <Button
    nativeButton={false}
    render={<Link to="/dashboard/payment-gateways/new" />}
  >
    <Plus /> Add gateway
  </Button>
)

export function PaymentGatewaysPage() {
  const gateways = useQuery(paymentGatewaysQueries.list())
  const update = useUpdateGateway()
  const remove = useDeleteGateway()

  const [selected, setSelected] = useState<Gateway | null>(null)
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)

  let content
  if (gateways.isError)
    content = (
      <ErrorState
        error={gateways.error}
        onRetry={() => void gateways.refetch()}
      />
    )
  else if (!gateways.data)
    content = Array.from({ length: 2 }, (_, index) => (
      <Skeleton key={index} className="h-40 w-full rounded-xl" />
    ))
  else if (!gateways.data.length)
    content = (
      <EmptyState
        icon={CreditCard}
        title="No payment gateways"
        description="Add one so employers can buy credits."
        action={addButton}
      />
    )
  else
    content = gateways.data.map((gateway) => (
      <GatewayCard
        key={gateway.id}
        gateway={gateway}
        onEdit={() => {
          update.reset()
          setSelected(gateway)
          setEditOpen(true)
        }}
        onDelete={() => {
          setSelected(gateway)
          setDeleteOpen(true)
        }}
      />
    ))

  return (
    <>
      <PageHeader
        title="Payment gateways"
        description="Providers employers pay through when buying credits."
        actions={addButton}
      />
      <div className="grid max-w-4xl gap-4">{content}</div>

      <FormDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        title="Edit gateway"
        description="New credentials take effect on the next payment."
        formId="edit-gateway"
        pending={update.isPending}
        className="sm:max-w-xl"
      >
        {selected && (
          <GatewayForm
            key={selected.id}
            id="edit-gateway"
            error={update.error}
            defaultValues={toGatewayFormValues(selected)}
            onSubmit={(values) => {
              update.mutate(
                { id: selected.id, values },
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
        title={`Delete ${selected?.displayName ?? "gateway"}?`}
        description="Employers can't pay through this gateway once it's deleted. This can't be undone."
        confirmLabel="Delete"
        destructive
        pending={remove.isPending}
        onConfirm={() => {
          if (selected) remove.mutate(selected.id)
          setDeleteOpen(false)
        }}
      />
    </>
  )
}
