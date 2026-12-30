import { useTranslation } from "@workspace/i18n/react"
import { CheckIcon, PencilIcon } from "lucide-react"

import {
  Fact,
  GuideArt,
  Marked,
  Paper,
  PenArrow,
  PenUnderline,
} from "@/components/guide/guide-art"

const CONFIRMED = ["email", "mobile"] as const

export function AccountScene() {
  const { t } = useTranslation("employerGuide")

  return (
    <GuideArt>
      <div className="bg-brand-muted px-4 py-5">
        <p className="text-xs font-semibold text-brand-text">
          {t("scenes.account.label")}
        </p>
        <p className="mt-2 rounded-lg border border-brand/30 bg-card p-3 font-medium">
          {t("scenes.account.user")}
          <PenUnderline>{t("scenes.account.domain")}</PenUnderline>
        </p>
        <p className="mt-3 text-xs text-pretty text-brand-text">
          {t("scenes.account.hint")}
        </p>
      </div>
      <ul className="flex flex-col gap-2.5 border-t p-4">
        {CONFIRMED.map((item) => (
          <Fact key={item} icon={CheckIcon}>
            {t(`scenes.account.${item}`)}
          </Fact>
        ))}
      </ul>
    </GuideArt>
  )
}

const CERTIFICATE_ROWS = ["name", "number", "address"] as const

export function CompanyScene() {
  const { t } = useTranslation("employerGuide")

  return (
    <GuideArt>
      <div className="bg-brand-muted px-5 pt-5">
        <Paper className="relative rounded-b-none border-b-0 pb-5">
          <p className="font-semibold">{t("scenes.company.document")}</p>
          <dl className="mt-3 flex flex-col gap-2 text-xs">
            {CERTIFICATE_ROWS.map((row) => (
              <div key={row}>
                <dt className="text-muted-foreground">
                  {t(`scenes.company.${row}.label`)}
                </dt>
                <dd className="font-medium">
                  {t(`scenes.company.${row}.value`)}
                </dd>
              </div>
            ))}
          </dl>
          <p className="pop-in absolute inset-e-3 bottom-4 -rotate-12 rounded-md border-2 border-success px-2 py-1 text-sm font-semibold text-success">
            {t("scenes.company.stamp")}
          </p>
        </Paper>
      </div>
      <div className="border-t p-4">
        <p className="font-semibold">{t("scenes.company.checked")}</p>
        <p className="mt-0.5 text-xs text-pretty text-muted-foreground">
          {t("scenes.company.private")}
        </p>
      </div>
    </GuideArt>
  )
}

const FILLED = ["experience", "skills"] as const

export function PostScene() {
  const { t } = useTranslation("employerGuide")

  return (
    <GuideArt>
      <div className="bg-brand-muted px-5 pt-5">
        <Paper className="rounded-b-none border-b-0 pb-6">
          <p className="text-xs text-muted-foreground">
            {t("scenes.post.file")}
          </p>
          <p className="mt-1 font-semibold">{t("scenes.post.title")}</p>
          <p className="mt-2 text-xs/relaxed text-pretty">
            {t("scenes.post.before")}{" "}
            <Marked>{t("scenes.post.experience")}</Marked>{" "}
            {t("scenes.post.between")}{" "}
            <Marked>{t("scenes.post.skills")}</Marked>.
          </p>
        </Paper>
      </div>
      <div className="relative border-t p-4">
        <PenArrow className="absolute inset-e-8 -top-6" />
        <dl className="flex flex-col gap-3">
          {FILLED.map((field) => (
            <div key={field}>
              <dt className="text-xs text-muted-foreground">
                {t(`scenes.post.${field}Label`)}
              </dt>
              <dd className="mt-1 flex flex-wrap items-center justify-between gap-x-2 rounded-lg border px-3 py-2 font-medium">
                {t(`scenes.post.${field}Value`)}
                <span className="text-xs font-semibold text-brand-text">
                  {t("scenes.post.fromJd")}
                </span>
              </dd>
            </div>
          ))}
          <div>
            <dt className="text-xs text-muted-foreground">
              {t("scenes.post.payLabel")}
            </dt>
            <dd className="mt-1 flex items-center gap-2 rounded-lg border border-dashed border-brand px-3 py-2 text-muted-foreground">
              <PencilIcon className="size-3.5 shrink-0" />
              {t("scenes.post.payValue")}
            </dd>
          </div>
        </dl>
      </div>
    </GuideArt>
  )
}
