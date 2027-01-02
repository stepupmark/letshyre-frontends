import { useTranslation } from "@workspace/i18n/react"
import { ClockIcon, EyeIcon, EyeOffIcon, PlayIcon } from "lucide-react"

import { Avatar } from "@/components/art/avatar"
import {
  Fact,
  GuideArt,
  Marked,
  PenCircle,
  Portrait,
} from "@/components/guide/guide-art"

export function ReviewScene() {
  const { t } = useTranslation("employerGuide")

  return (
    <GuideArt>
      <div className="relative flex justify-center bg-brand-muted pt-4">
        <Portrait of="vyshnavi" className="w-2/5" />
        <span className="absolute inset-s-4 bottom-4 grid size-10 place-items-center rounded-full bg-primary text-primary-foreground">
          <PlayIcon className="size-4 fill-current" />
        </span>
        <span className="absolute inset-e-4 bottom-4 text-xs font-semibold text-brand-text tabular-nums">
          {t("scenes.review.time")}
        </span>
      </div>
      <div className="h-1 bg-brand/20">
        <div className="h-full w-1/3 bg-brand" />
      </div>
      <div className="flex items-center justify-between gap-4 px-4 pt-5 pb-4">
        <p>
          <span className="block font-semibold">
            {t("scenes.review.person")}
          </span>
          <span className="text-xs text-muted-foreground">
            {t("scenes.review.scoreLabel")}
          </span>
        </p>
        <span className="me-2 text-2xl/none font-semibold">
          <PenCircle>{t("scenes.review.score")}</PenCircle>
        </span>
      </div>
      <dl className="flex flex-col gap-3 border-t p-4">
        <div>
          <dt className="text-xs text-muted-foreground">
            {t("scenes.review.strengthLabel")}
          </dt>
          <dd className="mt-0.5 text-pretty">
            <Marked>{t("scenes.review.strength")}</Marked>
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">
            {t("scenes.review.improveLabel")}
          </dt>
          <dd className="mt-0.5 text-pretty">{t("scenes.review.improve")}</dd>
        </div>
      </dl>
    </GuideArt>
  )
}

export function TeamScene() {
  const { t } = useTranslation("employerGuide")

  return (
    <GuideArt>
      <div className="p-4">
        <p className="text-xs text-muted-foreground">
          {t("scenes.team.account")}
        </p>
        <div className="mt-3 flex items-center gap-3">
          <Avatar name={t("scenes.team.member")} />
          <p>
            <span className="block font-semibold">
              {t("scenes.team.member")}
            </span>
            <span className="text-xs text-muted-foreground">
              {t("scenes.team.role")}
            </span>
          </p>
        </div>
      </div>
      <div className="border-t bg-brand-muted p-4">
        <p className="text-xs text-brand-text">{t("scenes.team.link")}</p>
        <div className="@container mt-3 rounded-xl border border-brand/30 bg-card">
          <div className="flex items-end gap-3 border-b px-3 pt-3 @max-[10rem]:flex-col @max-[10rem]:items-center">
            <Portrait of="vyshnavi" className="w-14 shrink-0" />
            <p className="self-center pb-3">
              <span className="block font-semibold">
                {t("scenes.review.person")}
              </span>
              <span className="text-xs text-muted-foreground">
                {t("scenes.team.scorecard")}
              </span>
            </p>
          </div>
          <ul className="flex flex-col gap-2 p-3 text-xs">
            <Fact icon={ClockIcon} className="text-brand-text">
              {t("scenes.team.expires")}
            </Fact>
            <Fact icon={EyeIcon} className="text-brand-text">
              {t("scenes.team.views")}
            </Fact>
            <Fact icon={EyeOffIcon} className="text-brand-text">
              {t("scenes.team.hidden")}
            </Fact>
          </ul>
        </div>
      </div>
    </GuideArt>
  )
}
