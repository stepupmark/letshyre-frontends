import { Tabs as BaseTabs } from "@base-ui/react/tabs"
import { useTranslation } from "@workspace/i18n/react"
import { Tabs, TabsList, TabsTrigger } from "@workspace/ui/components/tabs"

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
        <TabsList
          aria-label={t("bands.label")}
          className="relative isolate gap-1 rounded-lg border bg-muted/60 p-1 group-data-horizontal/tabs:h-10"
        >
          <BaseTabs.Indicator
            className="absolute inset-y-1 -z-10 rounded-md border bg-background transition-[translate,width] duration-200 ease-out motion-reduce:transition-none"
            style={{
              // Base UI measures the active tab from the physical left, in both directions
              left: 0,
              translate: "var(--active-tab-left) 0",
              width: "var(--active-tab-width)",
            }}
          />
          {BANDS.map((band) => (
            <TabsTrigger
              key={band}
              value={band}
              data-empty={counts[band] === 0 || undefined}
              className="group/band h-full flex-none gap-2 px-3 data-empty:text-muted-foreground/70 data-active:bg-transparent data-active:text-foreground"
            >
              {band === "all" ? t("bands.all") : t(`range.${band}`)}
              <span className="min-w-5 rounded-full bg-background px-1.5 text-center text-xs text-muted-foreground tabular-nums group-data-active/band:bg-muted group-data-active/band:text-foreground">
                {counts[band]}
              </span>
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
    </Tabs>
  )
}
