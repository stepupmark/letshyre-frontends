import { useTranslation } from "@workspace/i18n/react"
import { Button } from "@workspace/ui/components/button"

import { bulkTargets } from "../../lib/employer-jobs"
import { useBulkStatus } from "../../mutations/use-bulk-status"
import type { Job } from "../../schemas/employer-jobs.schema"

const LABEL = {
  open: "list.bulk.open",
  paused: "list.bulk.pause",
  closed: "list.bulk.close",
} as const

export function BulkActions({
  jobs,
  ids,
  clear,
}: {
  jobs: Job[]
  ids: string[]
  clear: () => void
}) {
  const { t } = useTranslation("jobs")
  const bulk = useBulkStatus()
  const { targets, picked } = bulkTargets(jobs, ids)

  return (
    <>
      {targets.map((status, i) => (
        <Button
          key={status}
          size="sm"
          variant={i === 0 ? "default" : "outline"}
          disabled={bulk.pending}
          onClick={() => {
            bulk.apply(picked, status, clear)
          }}
          className="animate-in fade-in-0 motion-reduce:animate-none"
        >
          {t(LABEL[status])}
        </Button>
      ))}
    </>
  )
}
