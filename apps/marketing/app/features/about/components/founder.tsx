import { useTranslation } from "@workspace/i18n/react"

import { Photo } from "@/components/photo"
import { SocialIcon } from "@/components/social-links"
import { COMPANY } from "@/lib/company"

const { founder } = COMPANY

export function Founder() {
  const { t } = useTranslation("about")

  return (
    <figure className="mx-auto flex w-full max-w-sm flex-col overflow-hidden rounded-2xl border lg:me-0">
      <Photo
        name="about/prathyusha-galidevara"
        alt={founder.name}
        sizes="(min-width: 26rem) 24rem, calc(100vw - 2rem)"
        priority
        className="aspect-square"
      />
      <figcaption className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t p-4">
        <span lang="en" className="flex flex-col">
          <span className="text-lg font-semibold tracking-tight">
            {founder.name}
          </span>
          <span className="text-muted-foreground">{founder.jobTitle}</span>
        </span>
        <a
          href={founder.url}
          target="_blank"
          rel="noopener noreferrer"
          className="more-link inline-flex min-h-11 items-center gap-2 text-sm wrap-anywhere [&_svg]:size-4 [&_svg]:shrink-0"
        >
          <SocialIcon network="linkedin" />
          {t("founder.linkedin")}
        </a>
      </figcaption>
    </figure>
  )
}
