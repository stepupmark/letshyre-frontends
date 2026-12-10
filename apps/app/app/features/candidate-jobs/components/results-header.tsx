import { Trans, useLocale, useTranslation } from "@workspace/i18n/react"
import { Button } from "@workspace/ui/components/button"
import { Bookmark, BookmarkCheck } from "lucide-react"
import type { ReactNode, Ref } from "react"

import { AnimatedNumber } from "@/components/animated-number"

import { PAGE_SIZE } from "../lib/search"

export function ResultsHeader({
  headingRef,
  headingId,
  total,
  page,
  shown,
  saved,
  onToggleSaved,
  filters,
}: {
  headingRef: Ref<HTMLHeadingElement>
  headingId: string
  total: number | null
  page: number
  shown: number
  saved: boolean | null
  onToggleSaved: () => void
  filters: ReactNode
}) {
  const { t } = useTranslation("candidateJobs")
  const locale = useLocale()
  const from = (page - 1) * PAGE_SIZE + 1

  return (
    <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
      <div className="min-w-0">
        <h2
          ref={headingRef}
          id={headingId}
          tabIndex={-1}
          className="text-base font-semibold tracking-tight outline-none"
        >
          {total === null ? (
            t("searching")
          ) : (
            <Trans
              t={t}
              i18nKey="results"
              count={total}
              components={{
                n: <AnimatedNumber value={total} locale={locale} />,
              }}
            />
          )}
        </h2>
        {total !== null && shown > 0 && total > shown && (
          <p className="text-xs text-muted-foreground tabular-nums">
            {t("showing", { from, to: from + shown - 1 })}
          </p>
        )}
        <p aria-live="polite" className="sr-only">
          {total === null ? t("searching") : t("found", { count: total })}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {filters}
        {saved !== null && (
          <Button
            variant="outline"
            className="max-sm:h-11"
            aria-pressed={saved}
            onClick={onToggleSaved}
          >
            {saved ? <BookmarkCheck /> : <Bookmark />}
            {saved ? t("saved.saved") : t("saved.save")}
          </Button>
        )}
      </div>
    </div>
  )
}
