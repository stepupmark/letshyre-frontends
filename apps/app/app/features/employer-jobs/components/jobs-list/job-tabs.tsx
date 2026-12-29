import { useTranslation } from "@workspace/i18n/react"
import { Tabs } from "@workspace/ui/components/tabs"

import { LineTab, LineTabsList } from "@/components/line-tabs"

import { JOB_TABS } from "../../lib/employer-jobs"
import type { JobTab } from "../../types"

export function JobTabs({
  value,
  onChange,
}: {
  value: JobTab
  onChange: (tab: JobTab) => void
}) {
  const { t } = useTranslation("jobs")
  return (
    <Tabs
      value={value}
      onValueChange={(next) => {
        onChange(next as JobTab)
      }}
    >
      <div className="-mx-4 no-scrollbar overflow-x-auto overflow-y-hidden px-4">
        <LineTabsList>
          {JOB_TABS.map((tab) => (
            <LineTab key={tab} value={tab}>
              {t(`list.tabs.${tab}`)}
            </LineTab>
          ))}
        </LineTabsList>
      </div>
    </Tabs>
  )
}
