import { useTranslation } from "@workspace/i18n/react"

import { Photo } from "@/components/photo"
import { SocialIcon } from "@/components/social-links"
import { COMPANY } from "@/lib/company"

const { founder } = COMPANY

export function Founder() {
  const { t } = useTranslation("about")

  return (
    <figure className="flex w-full max-w-sm flex-col gap-4 lg:ms-auto">
      <Photo
        name="about/prathyusha-galidevara"
        alt={founder.name}
        sizes="(min-width: 28rem) 24rem, 100vw"
        priority
        className="aspect-square rounded-2xl border"
      />
      <figcaption className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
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
          className="more-link inline-flex items-center gap-2 text-sm [&_svg]:size-4"
        >
          <SocialIcon network="linkedin" />
          {t("founder.linkedin")}
        </a>
      </figcaption>
    </figure>
  )
}
