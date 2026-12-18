import { dateTimeFormat } from "@workspace/i18n"
import { useLocale, useTranslation } from "@workspace/i18n/react"
import { Button } from "@workspace/ui/components/button"
import {
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog"
import { CalendarClock, Check, Eye } from "lucide-react"
import * as m from "motion/react-m"
import { useEffect, useRef } from "react"

import { CopyButton } from "@/components/copy-button"
import { duration, ease } from "@/lib/motion"

import { type ShareLink } from "../schemas/share.schema"
import { shareUrl } from "../lib/share"

export function Created({ link, name }: { link: ShareLink; name: string }) {
  const { t } = useTranslation(["candidate", "common"])
  const locale = useLocale()
  const url = shareUrl(link)
  const copy = useRef<HTMLButtonElement>(null)
  // the button that had focus left with the form
  useEffect(() => {
    copy.current?.focus()
  }, [])
  const expires = link.expires_at ? new Date(link.expires_at) : null

  return (
    <>
      <DialogHeader className="flex-row items-start gap-4">
        <m.span
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-success/10 text-success"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: duration.base, ease }}
        >
          {/* the tick lands after its circle, so it reads as confirmed */}
          <m.span
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: duration.base, ease, delay: duration.fast }}
          >
            <Check className="size-5" aria-hidden="true" />
          </m.span>
        </m.span>
        <span className="flex min-w-0 flex-col gap-1.5">
          <DialogTitle className="text-lg">{t("share.readyTitle")}</DialogTitle>
          <DialogDescription className="text-pretty">
            {t("share.readyLead", { name })}
          </DialogDescription>
        </span>
      </DialogHeader>
      {url ? (
        <div className="min-w-0 overflow-hidden rounded-lg border">
          <p
            className="bg-muted/50 p-3 font-mono text-sm break-all select-all"
            dir="ltr"
          >
            {url}
          </p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2 border-t px-3 py-2.5 text-sm text-muted-foreground">
            {expires && !Number.isNaN(expires.getTime()) && (
              <li className="flex items-center gap-2">
                <CalendarClock className="size-4" aria-hidden="true" />
                {t("share.expires", {
                  date: dateTimeFormat(locale, {
                    dateStyle: "medium",
                  }).format(expires),
                })}
              </li>
            )}
            {link.max_views != null && (
              <li className="flex items-center gap-2">
                <Eye className="size-4" aria-hidden="true" />
                {t("share.viewLimit", { count: link.max_views })}
              </li>
            )}
          </ul>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">{t("share.noLink")}</p>
      )}
      <DialogFooter>
        <DialogClose render={<Button variant={url ? "outline" : "default"} />}>
          {t("share.done")}
        </DialogClose>
        {url && (
          <CopyButton
            value={url}
            label={t("share.copy")}
            variant="default"
            size="default"
            className="min-w-32"
            ref={copy}
          />
        )}
      </DialogFooter>
    </>
  )
}
