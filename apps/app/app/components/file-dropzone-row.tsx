import { useLocale, useTranslation } from "@workspace/i18n/react"
import { Button } from "@workspace/ui/components/button"
import { Progress } from "@workspace/ui/components/progress"
import { Check, RotateCw, X, type LucideIcon } from "lucide-react"
import type { ReactNode } from "react"

import { UPLOAD_FAILED, type UploadState } from "@/hooks/use-file-upload"
import { formatBytes } from "@/lib/file-rules"

import { FileImage } from "./file-image"

type Picked = Exclude<UploadState, { status: "idle" | "invalid" }>

export function PickedRow({
  state,
  label,
  icon: Icon,
  badge,
  onRemove,
  onRetry,
  children,
}: {
  state: Picked
  label: string
  icon: LucideIcon
  badge?: ReactNode
  onRemove: () => void
  onRetry: () => void
  children?: ReactNode
}) {
  const { t } = useTranslation("common")
  const locale = useLocale()
  const { file } = state
  const settled = state.status === "selected" || state.status === "done"

  return (
    <div className="flex flex-col gap-2 px-4 py-3.5">
      <div className="flex items-center gap-3.5">
        <div className="relative shrink-0">
          {file.type.startsWith("image/") ? (
            <FileImage
              file={file}
              className="size-10 shrink-0 rounded-md border object-cover"
            />
          ) : (
            <span className="grid size-10 place-items-center rounded-lg bg-brand-muted text-brand-text">
              <Icon className="size-4.5" />
            </span>
          )}
          {settled &&
            (badge ?? (
              <span className="pop absolute -inset-e-1 -bottom-1 grid size-4.5 place-items-center rounded-full bg-success text-background ring-2 ring-background">
                <Check className="size-3" strokeWidth={3} />
              </span>
            ))}
        </div>
        <div className="flex min-w-0 flex-1 flex-col">
          <p className="text-sm font-medium">{label}</p>
          <p className="flex min-w-0 gap-1.5 text-xs text-muted-foreground">
            <span className="truncate">{file.name}</span>
            <span aria-hidden="true">·</span>
            <span className="shrink-0 tabular-nums">
              {formatBytes(file.size, locale)}
            </span>
          </p>
        </div>
        {state.status !== "uploading" && (
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={t("upload.remove", { name: file.name })}
            onClick={onRemove}
          >
            <X />
          </Button>
        )}
      </div>
      {state.status === "uploading" && (
        <Progress
          value={Math.round(state.progress * 100)}
          aria-label={t("upload.uploading", { name: file.name })}
        />
      )}
      {settled && children}
      {state.status === "failed" && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 text-sm"
        >
          <p className="text-danger">{t(UPLOAD_FAILED[state.reason])}</p>
          <Button variant="outline" size="sm" onClick={onRetry}>
            <RotateCw />
            {t("upload.retry")}
          </Button>
        </div>
      )}
    </div>
  )
}
