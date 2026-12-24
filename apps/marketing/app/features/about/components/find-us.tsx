import { useTranslation } from "@workspace/i18n/react"
import { cn } from "@workspace/ui/lib/utils"
import { type ReactNode, useId } from "react"

import { Section, SectionHeader } from "@/components/section"
import { COMPANY } from "@/lib/company"
import { SITE } from "@/lib/seo/site"

const { phone } = COMPANY

function Detail({
  label,
  className,
  children,
}: {
  label: string
  className?: string
  children: ReactNode
}) {
  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <dt className="text-sm font-normal tracking-normal text-muted-foreground">
        {label}
      </dt>
      <dd className="text-pretty">
        <bdi lang="en">{children}</bdi>
      </dd>
    </div>
  )
}

export function FindUs() {
  const { t } = useTranslation("about")
  const id = useId()

  return (
    <Section aria-labelledby={id} className="py-10 sm:py-14">
      <div className="grid gap-6 lg:grid-cols-3 lg:gap-16">
        <SectionHeader id={id} title={t("findUs.title")} />
        <dl className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3 lg:col-span-2">
          <Detail
            label={t("findUs.legalName")}
            className="col-span-full text-xl font-semibold tracking-tight"
          >
            {COMPANY.legalName}
          </Detail>
          <Detail label={t("findUs.address")} className="col-span-full">
            {COMPANY.address}
          </Detail>
          <Detail label={t("findUs.founded")}>{COMPANY.founded}</Detail>
          <Detail label={t("findUs.phone")}>
            <a
              href={`tel:${phone.value}`}
              className="text-link whitespace-nowrap tabular-nums"
            >
              {phone.label}
            </a>
          </Detail>
          <Detail label={t("findUs.email")} className="max-sm:col-span-full">
            <a href={`mailto:${SITE.email}`} className="text-link">
              {SITE.email}
            </a>
          </Detail>
        </dl>
      </div>
    </Section>
  )
}
