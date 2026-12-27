import { useTranslation } from "@workspace/i18n/react"
import { Button } from "@workspace/ui/components/button"
import { CheckIcon, LinkIcon } from "lucide-react"
import { useState } from "react"

import { useCopy } from "@/hooks/use-copy"

import { InstallerLink } from "./installer-link"

function selectLink(field: HTMLInputElement | null) {
  field?.focus()
  field?.select()
}

export function OtherDevice({ onStart }: { onStart: () => void }) {
  const { t } = useTranslation("download")
  const { canCopy, copied, copy } = useCopy()

  const [manual, setManual] = useState(false)
  const url = window.location.origin + window.location.pathname

  return (
    <div className="flex flex-col items-start gap-4 rounded-xl bg-brand-muted p-4 sm:p-5">
      <p className="max-w-xl text-pretty">{t("release.unsupported")}</p>
      {manual || !canCopy ? (
        <label className="flex w-full flex-col gap-2 text-sm font-medium">
          {t("copyManually")}
          <input
            type="text"
            dir="ltr"
            readOnly
            value={url}
            ref={manual ? selectLink : undefined}
            onFocus={(event) => {
              event.currentTarget.select()
            }}
            onClick={(event) => {
              event.currentTarget.select()
            }}
            className="min-h-11 w-full rounded-lg border bg-background px-3 text-base"
          />
        </label>
      ) : (
        <Button
          size="lg"
          className="h-auto min-h-12 max-w-full px-4 py-2 text-base wrap-anywhere whitespace-normal"
          onClick={() => {
            void copy(url).then((success) => {
              if (!success) setManual(true)
            })
          }}
        >
          {copied ? (
            <CheckIcon aria-hidden className="pop size-5" />
          ) : (
            <LinkIcon aria-hidden className="size-5" />
          )}
          {copied ? t("copied") : t("copyLink")}
        </Button>
      )}
      <span role="status" className="sr-only">
        {copied ? t("copied") : ""}
      </span>
      <p className="text-sm [&>a]:text-brand-text">
        <InstallerLink inline onStart={onStart}>
          {t("release.anyway")}
        </InstallerLink>
      </p>
    </div>
  )
}
