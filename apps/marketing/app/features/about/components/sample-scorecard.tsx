import { useFormat, useTranslation } from "@workspace/i18n/react"

import { ScoreRing } from "@/components/art/score-ring"

const SCORES = [
  { id: "clarity", score: 88 },
  { id: "relevance", score: 81 },
  { id: "depth", score: 77 },
] as const

export function SampleScorecard() {
  const { t } = useTranslation("about")
  const format = useFormat()

  return (
    <figure
      data-nosnippet
      className="flex w-full max-w-72 flex-col gap-3 rounded-xl border bg-card p-4"
    >
      <figcaption className="text-xs font-medium text-muted-foreground">
        {t("how.example.label")}
      </figcaption>
      <div className="flex items-center gap-4">
        <ScoreRing score={82} compact />
        <dl className="flex min-w-0 flex-1 flex-col gap-2 text-xs">
          {SCORES.map(({ id, score }) => (
            <div key={id} className="grid grid-cols-[1fr_auto] gap-x-2 gap-y-1">
              <dt className="truncate">{t(`how.example.${id}`)}</dt>
              <dd className="font-medium tabular-nums">
                {format.number(score)}
              </dd>
              <span
                aria-hidden
                className="col-span-2 h-1 overflow-hidden rounded-full bg-muted"
              >
                <span
                  className="block h-full rounded-full bg-brand"
                  style={{ width: `${score}%` }}
                />
              </span>
            </div>
          ))}
        </dl>
      </div>
    </figure>
  )
}
