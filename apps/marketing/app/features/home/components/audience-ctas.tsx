import { useTranslation } from "@workspace/i18n/react"
import { buttonVariants } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import { ArrowRightIcon } from "lucide-react"

import { useAppLinks } from "@/hooks/use-app-links"
import { CtaLink } from "@/components/cta-links"

import { Magnetic } from "./pointer-effects"

export function AudienceCtas({ className }: { className?: string }) {
  const links = useAppLinks()
  const { t } = useTranslation("home")

  return (
    <div className={cn("flex flex-wrap items-center gap-3", className)}>
      <Magnetic className="max-w-full max-sm:flex max-sm:flex-col">
        <CtaLink href={links.employerRegister}>
          {t("hero.ctaHiring")}
          <ArrowRightIcon aria-hidden className="rtl:-scale-x-100" />
        </CtaLink>
      </Magnetic>
      <Magnetic className="max-w-full max-sm:flex max-sm:flex-col">
        <a
          href={links.candidateRegister}
          className={cn(
            buttonVariants({ size: "lg", variant: "outline" }),
            "h-auto min-h-12 max-w-full border-foreground/20 px-6 py-2 text-center wrap-anywhere whitespace-normal hover:border-brand"
          )}
        >
          {t("hero.ctaCandidate")}
        </a>
      </Magnetic>
    </div>
  )
}
