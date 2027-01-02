import { useTranslation } from "@workspace/i18n/react"
import { CheckIcon, LockOpenIcon, TimerIcon } from "lucide-react"

import {
  Fact,
  GuideArt,
  PenCircle,
  Portrait,
} from "@/components/guide/guide-art"

export function InterviewScene() {
  const { t } = useTranslation("candidateGuide")

  return (
    <GuideArt>
      <div className="flex items-center justify-between border-b px-4 py-2.5 text-xs font-semibold">
        <span className="flex items-center gap-1.5 text-danger">
          <span className="size-2 rounded-full bg-danger" />
          {t("scenes.interview.recording")}
        </span>
        <span className="flex items-center gap-1 tabular-nums">
          <TimerIcon className="size-3.5" />
          <bdi dir="ltr">{t("scenes.interview.timer")}</bdi>
        </span>
      </div>
      <div className="p-4">
        <p className="text-xs text-muted-foreground">
          {t("scenes.interview.number")}
        </p>
        <p className="mt-1 text-base/snug font-semibold text-pretty">
          {t("scenes.interview.question")}
        </p>
      </div>
      <div className="grid grid-cols-[3fr_2fr] items-end gap-3 border-t bg-brand-muted ps-4 pe-3 pt-3">
        <p className="self-center pb-3 text-xs/relaxed text-pretty">
          {t("scenes.interview.answer")}
          <span className="ms-0.5 inline-block h-3.5 w-0.5 bg-brand align-text-bottom" />
        </p>
        <Portrait of="vyshnavi" className="w-full" />
      </div>
    </GuideArt>
  )
}

const UNLOCKED = ["contact", "documents", "recording"] as const

export function AfterScene() {
  const { t } = useTranslation("candidateGuide")

  return (
    <GuideArt>
      <p className="px-4 pt-4 text-xs font-medium text-muted-foreground">
        {t("scenes.after.sample")}
      </p>
      <div className="grid grid-cols-[2fr_3fr] items-end gap-3 border-b px-4 pt-2">
        <Portrait of="vyshnavi" className="w-full" />
        <div className="min-w-0 pb-4">
          <p className="text-base/tight font-semibold tracking-tight">
            {t("scenes.person")}
          </p>
          <p className="text-xs text-muted-foreground">{t("scenes.roleA")}</p>
          <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-brand-text">
            <span className="text-3xl leading-none font-semibold tracking-tighter">
              <PenCircle>{t("scenes.after.score")}</PenCircle>
            </span>
            <span className="text-xs/tight font-semibold">
              {t("scenes.after.scoreLabel")}
            </span>
          </p>
        </div>
      </div>
      <div className="p-4">
        <p className="flex items-center gap-2 font-semibold text-brand-text">
          <LockOpenIcon className="size-4 shrink-0" />
          {t("scenes.after.unlockedBy")}
        </p>
        <ul className="mt-3 flex flex-col gap-2">
          {UNLOCKED.map((item) => (
            <Fact key={item} icon={CheckIcon}>
              {t(`scenes.after.${item}`)}
            </Fact>
          ))}
        </ul>
      </div>
    </GuideArt>
  )
}
