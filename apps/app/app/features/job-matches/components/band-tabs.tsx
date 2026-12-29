import { useTranslation } from "@workspace/i18n/react"
import { Tabs } from "@workspace/ui/components/tabs"

import { LineTab, LineTabsList } from "@/components/line-tabs"

import { BANDS, type BandFilter } from "../lib/job-matches"

export function BandTabs({
  value,
  counts,
  onChange,
}: {
  value: BandFilter
  counts: Record<BandFilter, number>
  onChange: (band: BandFilter) => void
}) {
  const { t } = useTranslation("matches")
  return (
    <Tabs
      value={value}
      onValueChange={(next) => {
        onChange(next as BandFilter)
      }}
    >
      <div className="-mx-4 no-scrollbar overflow-x-auto overflow-y-hidden px-4">
        <LineTabsList aria-label={t("bands.label")}>
          {BANDS.map((band) => (
            <LineTab key={band} value={band} count={counts[band]}>
              {band === "all" ? t("bands.all") : t(`range.${band}`)}
            </LineTab>
          ))}
        </LineTabsList>
      </div>
    </Tabs>
  )
}
