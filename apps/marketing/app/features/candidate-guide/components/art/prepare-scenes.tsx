import { useTranslation } from "@workspace/i18n/react"
import { CheckIcon, MonitorIcon, SmartphoneIcon, XIcon } from "lucide-react"

import {
  Fact,
  GuideArt,
  PenUnderline,
  Portrait,
} from "@/components/guide/guide-art"

export function AppScene() {
  const { t } = useTranslation("candidateGuide")

  return (
    <GuideArt>
      <div className="bg-brand-muted px-4 pt-5 pb-4">
        <div className="mx-4 rounded-t-xl border-2 border-b-0 border-brand-text bg-card p-3">
          <div className="flex items-end gap-2 border-b">
            <Portrait of="vyshnavi" className="w-12 shrink-0" />
            <p className="pb-2 text-xs">
              <span className="block font-semibold">{t("scenes.person")}</span>
              <span className="text-muted-foreground">
                {t("scenes.app.left")}
              </span>
            </p>
          </div>
          <p className="mt-3 rounded-lg bg-primary py-2 text-center text-xs font-semibold text-primary-foreground">
            {t("scenes.app.take")}
          </p>
        </div>
        <div className="flex h-3 justify-center rounded-b-xl border-2 border-brand-text bg-card">
          <span className="h-1 w-12 rounded-b-sm bg-brand-text" />
        </div>
      </div>
      <ul className="flex flex-col gap-2.5 p-4">
        <li className="flex items-center gap-2">
          <MonitorIcon className="size-4 shrink-0 text-brand-text" />
          {t("scenes.app.windows")}
          <CheckIcon className="ms-auto size-4 shrink-0 text-success" />
        </li>
        <li className="flex items-center gap-2 text-muted-foreground">
          <SmartphoneIcon className="size-4 shrink-0" />
          {t("scenes.app.phone")}
          <XIcon className="ms-auto size-4 shrink-0" />
        </li>
      </ul>
    </GuideArt>
  )
}

const CHECKS = ["apps", "permissions", "voice"] as const

export function ChecksScene() {
  const { t } = useTranslation("candidateGuide")

  return (
    <GuideArt>
      <div className="grid grid-cols-2 gap-3 p-4">
        <figure>
          <div className="overflow-hidden rounded-lg border px-2 pt-2">
            <Portrait of="vyshnavi" className="w-full" />
          </div>
          <figcaption className="mt-1.5 text-xs text-muted-foreground">
            {t("scenes.checks.profile")}
          </figcaption>
        </figure>
        <figure>
          <div className="overflow-hidden rounded-lg border-2 border-brand px-2 pt-2">
            <Portrait of="vyshnavi" className="w-full" />
          </div>
          <figcaption className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className="size-1.5 rounded-full bg-danger" />
            {t("scenes.checks.live")}
          </figcaption>
        </figure>
      </div>
      <p className="pb-5 text-center font-semibold text-brand-text">
        <PenUnderline>{t("scenes.checks.match")}</PenUnderline>
      </p>
      <ul className="flex flex-col gap-2 border-t p-4">
        {CHECKS.map((check) => (
          <Fact key={check} icon={CheckIcon}>
            {t(`scenes.checks.${check}`)}
          </Fact>
        ))}
      </ul>
    </GuideArt>
  )
}

export function RoleScene() {
  const { t } = useTranslation("candidateGuide")

  return (
    <GuideArt>
      <div className="p-4">
        <p className="text-base font-semibold text-balance">
          {t("scenes.role.question")}
        </p>
        <div className="mt-4 flex items-center gap-3 rounded-xl border-2 border-brand p-3">
          <span className="relative size-5 shrink-0 rounded-sm border-2 border-brand-text">
            <svg
              viewBox="0 0 28 28"
              className="absolute -inset-e-2 -top-2.5 size-7 overflow-visible text-brand-text"
            >
              <path
                pathLength={1}
                d="M4 15C7 17 9 20 11 24C14 15 19 8 27 3"
                strokeWidth={3}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="draw-in fill-none stroke-current"
              />
            </svg>
          </span>
          <p>
            <span className="block font-semibold">{t("scenes.roleA")}</span>
            <span className="text-xs text-muted-foreground">
              {t("scenes.role.onboarding")}
            </span>
          </p>
        </div>
        <div className="mt-2 flex items-center gap-3 rounded-xl border p-3">
          <span className="size-5 shrink-0 rounded-sm border-2" />
          <p className="font-medium">{t("scenes.roleB")}</p>
        </div>
      </div>
      <div className="border-t bg-brand-muted px-4 py-3">
        <p className="flex items-center justify-between gap-2 text-xs font-semibold text-brand-text">
          {t("scenes.role.count")}
          <span className="flex gap-1.5">
            <span className="size-3 rounded-full bg-brand-text" />
            <span className="size-3 rounded-full border-2 border-brand-text" />
            <span className="size-3 rounded-full border-2 border-brand-text" />
          </span>
        </p>
      </div>
    </GuideArt>
  )
}
