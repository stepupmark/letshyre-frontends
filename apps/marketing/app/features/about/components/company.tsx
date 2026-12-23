import { useTranslation } from "@workspace/i18n/react"
import { type ReactNode, useId } from "react"

import { Photo } from "@/components/photo"
import { Section, SectionHeader } from "@/components/section"
import { SocialIcon } from "@/components/social-links"
import { COMPANY } from "@/lib/company"
import { SITE } from "@/lib/seo/site"

const { founder, phone } = COMPANY

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-1 py-4 first:pt-0 last:pb-0 sm:grid-cols-3 sm:gap-6">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="text-pretty sm:col-span-2">
        <bdi lang="en">{children}</bdi>
      </dd>
    </div>
  )
}

export function Company() {
  const { t } = useTranslation("about")
  const headingId = useId()

  return (
    <Section aria-labelledby={headingId} className="border-t py-14 sm:py-20">
      <SectionHeader id={headingId} title={t("company.title")} />
      <div className="mt-10 grid gap-10 md:grid-cols-3 lg:gap-16">
        <div className="flex flex-col gap-4">
          <Photo
            name="about/prathyusha-galidevara"
            alt={founder.name}
            sizes="(min-width: 64rem) 20rem, (min-width: 48rem) 30vw, 20rem"
            className="aspect-square w-full max-w-xs rounded-2xl border"
          />
          <div lang="en">
            <h3 className="text-xl font-semibold tracking-tight">
              {founder.name}
            </h3>
            <p className="text-muted-foreground">{founder.jobTitle}</p>
          </div>
          <a
            href={founder.url}
            target="_blank"
            rel="noopener noreferrer"
            className="more-link inline-flex w-fit items-center gap-2 text-sm [&_svg]:size-4"
          >
            <SocialIcon network="linkedin" />
            {t("company.linkedin")}
          </a>
        </div>
        <dl className="flex flex-col divide-y self-start md:col-span-2">
          <Fact label={t("company.legalName")}>{COMPANY.legalName}</Fact>
          <Fact label={t("company.founded")}>{COMPANY.founded}</Fact>
          <Fact label={t("company.address")}>{COMPANY.address}</Fact>
          <Fact label={t("company.phone")}>
            <a href={`tel:${phone.value}`} className="text-link tabular-nums">
              {phone.label}
            </a>
          </Fact>
          <Fact label={t("company.email")}>
            <a href={`mailto:${SITE.email}`} className="text-link">
              {SITE.email}
            </a>
          </Fact>
        </dl>
      </div>
    </Section>
  )
}
