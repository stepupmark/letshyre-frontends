import { useContext, useEffect } from "react"
import { useBlocker } from "react-router"

import { ConfirmDialog } from "@/components/feedback/confirm-dialog"

import { UnsavedChangesContext } from "./unsaved-changes-context"

interface DiscardDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onDiscard: () => void
}

export function DiscardDialog({
  open,
  onOpenChange,
  onDiscard,
}: DiscardDialogProps) {
  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Discard unsaved changes?"
      description="You've edited this form but haven't saved it. Leaving now throws those changes away."
      confirmLabel="Discard changes"
      destructive
      onConfirm={onDiscard}
    />
  )
}

export function UnsavedChangesGuard({ when }: { when: boolean }) {
  const setUnsaved = useContext(UnsavedChangesContext)
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      when && currentLocation.pathname !== nextLocation.pathname
  )

  useEffect(() => {
    setUnsaved?.(when)
    return () => setUnsaved?.(false)
  }, [setUnsaved, when])

  useEffect(() => {
    if (!when) return
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault()
    }
    window.addEventListener("beforeunload", onBeforeUnload)
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload)
    }
  }, [when])

  return (
    <DiscardDialog
      open={blocker.state === "blocked"}
      onOpenChange={(open) => {
        if (!open) blocker.reset?.()
      }}
      onDiscard={() => blocker.proceed?.()}
    />
  )
}
