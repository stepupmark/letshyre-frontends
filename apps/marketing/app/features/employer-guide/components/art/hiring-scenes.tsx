import { useTranslation } from "@workspace/i18n/react"
import { CheckIcon } from "lucide-react"

import { GuideArt, PenCircle, Portrait } from "@/components/guide/guide-art"

const PEOPLE = ["vyshnavi", "arjun", "meera"] as const

export function PoolScene() {
  const { t } = useTranslation("employerGuide")

  return (
    <GuideArt>
      <div className="bg-brand-text px-4 py-3 text-primary-foreground">
        <p className="font-semibold">{t("scenes.pool.job")}</p>
        <p className="text-xs">{t("scenes.pool.sorted")}</p>
      </div>
      <ol className="divide-y px-4">
        {PEOPLE.map((id, i) => (
          <li key={id} className="flex items-end gap-3 pt-3">
            <Portrait of={id} className="w-14 shrink-0" />
            <div className="flex min-w-0 flex-1 items-center justify-between gap-3 self-center pb-3">
              <p className="min-w-0">
                <span className="block font-semibold">
                  {t(`scenes.pool.${id}.name`)}
                </span>
                <span className="text-xs text-muted-foreground">
                  {t(`scenes.pool.${id}.band`)}
                </span>
              </p>
              <span className="me-2 text-base font-semibold tabular-nums">
                {i === 0 ? (
                  <PenCircle>{t(`scenes.pool.${id}.match`)}</PenCircle>
                ) : (
                  t(`scenes.pool.${id}.match`)
                )}
              </span>
            </div>
          </li>
        ))}
      </ol>
    </GuideArt>
  )
}

export function UnlockScene() {
  const { t } = useTranslation("employerGuide")

  return (
    <GuideArt>
      <div className="p-4">
        <p className="text-base font-semibold">{t("scenes.unlock.title")}</p>
        <div className="mt-3 flex items-start gap-3 rounded-xl border-2 border-brand p-3">
          <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-sm bg-primary text-primary-foreground">
            <CheckIcon className="size-3" />
          </span>
          <p className="flex-1">
            <span className="block font-semibold">
              {t("scenes.unlock.first")}
            </span>
            <span className="text-xs text-brand-text">
              {t("scenes.unlock.jobRole")}
            </span>
          </p>
        </div>
        <div className="mt-2 flex items-start gap-3 rounded-xl border p-3">
          <span className="mt-0.5 size-4 shrink-0 rounded-sm border" />
          <p className="font-medium">{t("scenes.unlock.second")}</p>
        </div>
      </div>
      <div className="border-t border-dashed bg-brand-muted p-4">
        <p className="flex justify-between gap-3">
          {t("scenes.unlock.cost")}
          <span className="font-semibold tabular-nums">
            {t("scenes.unlock.credit")}
          </span>
        </p>
        <p className="mt-3 flex items-center justify-between gap-3">
          {t("scenes.unlock.balance")}
          <span className="flex items-center gap-3 text-2xl/none font-semibold tabular-nums">
            <span className="relative text-muted-foreground">
              {t("scenes.unlock.before")}
              <svg
                viewBox="0 0 40 28"
                preserveAspectRatio="none"
                className="absolute -inset-x-1 inset-y-0 h-full w-[calc(100%+0.5rem)] overflow-visible text-brand-text"
              >
                <path
                  pathLength={1}
                  d="M2 20C13 16 25 11 38 7"
                  strokeWidth={3}
                  strokeLinecap="round"
                  className="draw-in fill-none stroke-current"
                />
              </svg>
            </span>
            <span className="text-brand-text">{t("scenes.unlock.after")}</span>
          </span>
        </p>
      </div>
    </GuideArt>
  )
}
