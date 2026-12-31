import { safeUrl } from "@workspace/api"
import { useState, type ReactNode } from "react"
import { Check, FileText } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"
import { buttonVariants } from "@workspace/ui/components/button"

import { DocumentViewerDialog, type ViewerDocument } from "./document-viewer"

/** One file as a row that opens on click; `children` sit under it in the same box. */
export function DocumentRow({
  document: doc,
  opened = false,
  onView,
  children,
}: {
  document: ViewerDocument
  opened?: boolean
  onView: () => void
  children?: ReactNode
}) {
  const name = (
    <span className="flex min-w-0 items-center gap-2">
      <FileText className="size-4 shrink-0 text-muted-foreground" />
      {doc.label}
    </span>
  )

  return (
    <div className="rounded-lg border">
      {safeUrl(doc.url) ? (
        <button
          type="button"
          className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-start text-sm outline-none hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50"
          onClick={onView}
        >
          <span className="sr-only">View </span>
          {name}
          <span className="flex shrink-0 items-center gap-2">
            {opened && (
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <Check className="size-3.5" /> Opened
              </span>
            )}
            <span
              aria-hidden
              className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
            >
              View
            </span>
          </span>
        </button>
      ) : (
        <div className="flex min-h-11 items-center justify-between gap-3 px-3 py-2 text-sm">
          {name}
          <span className="text-xs text-muted-foreground">
            {doc.url ? "Invalid link" : "Not uploaded"}
          </span>
        </div>
      )}
      {children && <div className="border-t px-3 py-2">{children}</div>}
    </div>
  )
}

interface DocumentListProps {
  documents: ViewerDocument[]
  className?: string
}

export function DocumentList({ documents, className }: DocumentListProps) {
  const [viewing, setViewing] = useState<number | null>(null)

  return (
    <>
      <div className={cn("grid gap-2", className)}>
        {documents.map((doc, index) => (
          <DocumentRow
            key={doc.label}
            document={doc}
            onView={() => {
              setViewing(index)
            }}
          />
        ))}
      </div>
      <DocumentViewerDialog
        documents={documents}
        index={viewing}
        onIndexChange={setViewing}
      />
    </>
  )
}
