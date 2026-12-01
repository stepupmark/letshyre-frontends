import { safeUrl } from "@workspace/api"
import { useEffect, useState, type ReactNode } from "react"
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink as ExternalLinkIcon,
  FileX,
} from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"
import { Button, buttonVariants } from "@workspace/ui/components/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@workspace/ui/components/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"

import { Preview } from "./document-preview"

export interface ViewerDocument {
  label: string
  url: string | null | undefined
}

interface DocumentViewerProps {
  documents: ViewerDocument[]
  index: number
  onIndexChange: (index: number) => void
  className?: string
}

function DocumentSwitcher({
  documents,
  index,
  onIndexChange,
}: Omit<DocumentViewerProps, "className">) {
  if (documents.length < 2)
    return (
      <span className="min-w-0 flex-1 truncate px-2 text-sm font-medium">
        {documents[index]?.label}
      </span>
    )

  return (
    <>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Previous document"
        disabled={index <= 0}
        onClick={() => {
          onIndexChange(index - 1)
        }}
      >
        <ChevronLeft />
      </Button>
      <Select
        value={String(index)}
        items={documents.map((doc, position) => ({
          value: String(position),
          label: doc.label,
        }))}
        onValueChange={(value) => {
          onIndexChange(Number(value))
        }}
      >
        <SelectTrigger
          size="sm"
          aria-label="Document"
          className="min-w-0 flex-1 border-none shadow-none"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {documents.map((doc, position) => (
            <SelectItem key={doc.label} value={String(position)}>
              {doc.label}
              {!safeUrl(doc.url) && (
                <span className="text-muted-foreground">· missing</span>
              )}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <span className="px-1 text-xs text-muted-foreground tabular-nums">
        {index + 1} / {documents.length}
      </span>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Next document"
        disabled={index >= documents.length - 1}
        onClick={() => {
          onIndexChange(index + 1)
        }}
      >
        <ChevronRight />
      </Button>
    </>
  )
}

function DocumentViewer({
  documents: latest,
  index,
  onIndexChange,
  className,
}: DocumentViewerProps) {
  // signed links change on every refetch, which would reload the open file
  const [documents] = useState(latest)
  const current = documents[index]
  const url = safeUrl(current?.url)

  return (
    <div
      className={cn(
        "flex flex-col overflow-hidden rounded-xl border bg-card",
        className
      )}
    >
      <div className="flex items-center gap-1 border-b p-2">
        <DocumentSwitcher
          documents={documents}
          index={index}
          onIndexChange={onIndexChange}
        />
        {url ? (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open in new tab"
            className={cn(
              buttonVariants({ variant: "ghost", size: "icon-sm" })
            )}
          >
            <ExternalLinkIcon />
          </a>
        ) : (
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Open in new tab"
            disabled
          >
            <ExternalLinkIcon />
          </Button>
        )}
      </div>
      <div className="min-h-0 flex-1">
        {url ? (
          <Preview key={url} url={url} label={current?.label ?? "Document"} />
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-2 text-sm text-muted-foreground">
            <FileX className="size-8" />
            {current?.url
              ? "The link to this file is invalid."
              : "Not uploaded yet."}
          </div>
        )}
      </div>
    </div>
  )
}

interface DocumentViewerDialogProps {
  title?: string
  /** Shown beside the open file, for whatever it is being checked against. */
  aside?: ReactNode
  documents: ViewerDocument[]
  index: number | null
  onIndexChange: (index: number | null) => void
}

export function DocumentViewerDialog({
  title = "Documents",
  aside,
  documents,
  index,
  onIndexChange,
}: DocumentViewerDialogProps) {
  const open = index !== null

  useEffect(() => {
    if (index === null) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.target instanceof Element &&
        event.target.closest("[role=listbox]")
      )
        return
      if (event.key === "ArrowLeft" && index > 0) onIndexChange(index - 1)
      if (event.key === "ArrowRight" && index < documents.length - 1)
        onIndexChange(index + 1)
    }
    // the dialog stops arrow keys from bubbling, so catch them on the way down
    window.addEventListener("keydown", onKeyDown, true)
    return () => {
      window.removeEventListener("keydown", onKeyDown, true)
    }
  }, [index, documents.length, onIndexChange])

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onIndexChange(null)
      }}
    >
      <DialogContent
        className={cn(
          "flex h-[90svh] max-w-[calc(100%-2rem)] flex-col gap-0 p-0 sm:max-w-6xl",
          Boolean(aside) && "sm:max-w-7xl lg:flex-row"
        )}
      >
        <DialogTitle className="sr-only">{title}</DialogTitle>
        <DialogDescription className="sr-only">
          {documents.length > 1
            ? "Use the arrow keys to move between documents."
            : "Document preview"}
        </DialogDescription>
        {index !== null && (
          <DocumentViewer
            documents={documents}
            index={index}
            onIndexChange={onIndexChange}
            className={cn(
              "min-h-0 min-w-0 flex-1 rounded-none border-0 [&>div:first-child]:pe-12",
              // the close button sits over the details column once it is beside the file
              Boolean(aside) && "lg:[&>div:first-child]:pe-2"
            )}
          />
        )}
        {aside && (
          <div
            role="group"
            aria-label="Details to check"
            className="max-h-1/3 shrink-0 overflow-y-auto border-t p-4 lg:max-h-none lg:w-72 lg:border-s lg:border-t-0 lg:pt-12"
          >
            {aside}
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
