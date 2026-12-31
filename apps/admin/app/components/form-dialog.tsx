import { useState, type ReactNode } from "react"
import { LoaderCircle } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog"

import { UnsavedChangesContext } from "./unsaved-changes-context"
import { DiscardDialog } from "./unsaved-changes-guard"

interface FormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  /** Id of the form in `children`, which the save button submits. */
  formId: string
  pending: boolean
  className?: string
  children: ReactNode
}

/** Asks before closing over unsaved edits and stays open while `pending`. */
export function FormDialog({
  open,
  onOpenChange,
  title,
  description,
  formId,
  pending,
  className,
  children,
}: FormDialogProps) {
  const [unsaved, setUnsaved] = useState(false)
  const [discardOpen, setDiscardOpen] = useState(false)

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (pending) return
        if (!next && unsaved) setDiscardOpen(true)
        else onOpenChange(next)
      }}
    >
      <DialogContent className={className}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <UnsavedChangesContext value={setUnsaved}>
          {children}
        </UnsavedChangesContext>
        <DialogFooter>
          <DialogClose
            disabled={pending}
            render={<Button type="button" variant="outline" />}
          >
            Cancel
          </DialogClose>
          <Button type="submit" form={formId} disabled={pending}>
            {pending && <LoaderCircle className="animate-spin" />}
            Save changes
          </Button>
        </DialogFooter>
        <DiscardDialog
          open={discardOpen}
          onOpenChange={setDiscardOpen}
          onDiscard={() => {
            setDiscardOpen(false)
            onOpenChange(false)
          }}
        />
      </DialogContent>
    </Dialog>
  )
}
