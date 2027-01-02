import { useTranslation } from "@workspace/i18n/react"
import { EyeIcon, LockIcon, MailIcon } from "lucide-react"

import {
  GuideArt,
  Marked,
  Paper,
  PenArrow,
  PenUnderline,
  Portrait,
} from "@/components/guide/guide-art"

export function AccountScene() {
  const { t } = useTranslation("candidateGuide")
  const code = t("scenes.account.code")

  return (
    <GuideArt>
      <div className="bg-brand-muted px-4 pt-4 pb-7">
        <div className="rounded-xl border border-brand/30 bg-card p-3">
          <p className="flex items-center gap-2 text-xs text-muted-foreground">
            <MailIcon className="size-4 text-brand-text" />
            {t("scenes.account.from")}
          </p>
          <p className="mt-2">
            {t("scenes.account.message")}{" "}
            <Marked>
              <bdi dir="ltr">{code}</bdi>
            </Marked>
          </p>
        </div>
      </div>
      <div className="relative px-4 pt-7 pb-5">
        <PenArrow className="absolute inset-e-8 -top-7" />
        <p className="font-semibold">{t("scenes.account.enter")}</p>
        <div dir="ltr" className="mt-3 grid grid-cols-6 gap-1.5">
          {Array.from(code, (digit, i) => (
            <span
              key={i}
              className="grid h-10 place-items-center rounded-lg border text-base font-semibold tabular-nums last:border-2 last:border-brand"
            >
              {digit}
            </span>
          ))}
        </div>
      </div>
    </GuideArt>
  )
}

export function ProfileScene() {
  const { t } = useTranslation("candidateGuide")

  return (
    <GuideArt>
      <div className="flex justify-center border-b p-4">
        <div className="relative w-1/2 px-3 pt-3">
          <Portrait of="vyshnavi" className="w-full" />
          <svg
            viewBox="0 0 100 104"
            preserveAspectRatio="none"
            className="absolute inset-0 size-full overflow-visible text-brand"
          >
            <path
              d="M0 16V6Q0 0 6 0H16M84 0H94Q100 0 100 6V16M100 88V98Q100 104 94 104H84M16 104H6Q0 104 0 98V88"
              strokeWidth={2}
              strokeLinecap="round"
              className="fill-none stroke-current"
            />
          </svg>
        </div>
      </div>
      <dl className="divide-y px-4">
        <div className="py-3">
          <dt className="font-semibold">{t("scenes.profile.photo")}</dt>
          <dd className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
            <EyeIcon className="size-3.5 shrink-0" />
            {t("scenes.profile.seen")}
          </dd>
        </div>
        <div className="py-3">
          <dt className="flex flex-wrap justify-between gap-x-2 font-semibold">
            {t("scenes.profile.aadhaar")}
            <span dir="ltr" className="font-medium tabular-nums">
              {t("scenes.profile.masked")}
            </span>
          </dt>
          <dd className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
            <LockIcon className="size-3.5 shrink-0" />
            {t("scenes.profile.private")}
          </dd>
        </div>
      </dl>
    </GuideArt>
  )
}

const RESUME_ROWS = ["experience", "skills", "education"] as const

export function DocumentsScene() {
  const { t } = useTranslation("candidateGuide")

  return (
    <GuideArt>
      <div className="bg-brand-muted px-5 pt-5">
        <Paper className="rounded-b-none border-b-0 pb-6">
          <p className="font-semibold">{t("scenes.person")}</p>
          <p className="text-xs text-muted-foreground">
            {t("scenes.documents.resume")}
          </p>
          <dl className="mt-3 flex flex-col gap-2 text-xs/relaxed">
            {RESUME_ROWS.map((row) => (
              <div key={row}>
                <dt className="text-muted-foreground">
                  {t(`scenes.documents.${row}.label`)}
                </dt>
                <dd>
                  {row === "education" ? (
                    t(`scenes.documents.${row}.value`)
                  ) : (
                    <Marked>{t(`scenes.documents.${row}.value`)}</Marked>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </Paper>
      </div>
      <div className="relative border-t px-4 pt-4 pb-6">
        <PenArrow className="absolute inset-e-8 -top-6" />
        <p className="text-xs text-muted-foreground">
          {t("scenes.documents.suggested")}
        </p>
        <p className="mt-2 font-semibold text-brand-text">
          <PenUnderline>{t("scenes.roleA")}</PenUnderline>
        </p>
        <p className="mt-3 text-muted-foreground">{t("scenes.roleB")}</p>
      </div>
    </GuideArt>
  )
}
