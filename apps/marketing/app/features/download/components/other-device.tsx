import { useTranslation } from "@workspace/i18n/react"
import { Button } from "@workspace/ui/components/button"
import { CheckIcon, LinkIcon } from "lucide-react"

import { useCopy } from "@/hooks/use-copy"

import { InstallerLink } from "./installer-link"

/** Macs, phones, tablets and Linux: no build here, so help them get the page onto a Windows computer. */
export function OtherDevice({ onStart }: { onStart: () => void }) {
  const { t } = useTranslation("download")
  const { canCopy, copied, copy } = useCopy()

  return (
    <div className="flex flex-col items-start gap-4">
      <p className="max-w-xl text-pretty">{t("release.unsupported")}</p>
      {canCopy && (
        <Button
          size="lg"
          className="h-auto min-h-12 max-w-full px-6 py-2 text-base whitespace-normal"
          onClick={() => {
            void copy(window.location.href)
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
      <p className="text-sm">
        <InstallerLink inline onStart={onStart}>
          {t("release.anyway")}
        </InstallerLink>
      </p>
    </div>
  )
}
