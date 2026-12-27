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
    <Section id="company" aria-labelledby={id} className="py-10 sm:py-14">
      <div className="grid gap-6 lg:grid-cols-3 lg:gap-16">
        <SectionHeader id={id} title={t("findUs.title")} />
        <dl className="grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:col-span-2">
          <Detail
            label={t("findUs.legalName")}
            className="col-span-full text-xl font-semibold tracking-tight"
          >
            {COMPANY.legalName}
          </Detail>
          <Detail label={t("findUs.address")} className="col-span-full">
            {COMPANY.address}
          </Detail>
          <Detail label={t("findUs.phone")}>
            <a
              href={`tel:${phone.value}`}
              className="text-link inline-flex min-h-11 items-center whitespace-nowrap tabular-nums"
            >
              {phone.label}
            </a>
          </Detail>
          <Detail label={t("findUs.email")}>
            <a
              href={`mailto:${SITE.email}`}
              className="text-link inline-flex min-h-11 items-center wrap-anywhere"
            >
              {SITE.email}
            </a>
          </Detail>
        </dl>
      </div>
    </Section>
  )
}
