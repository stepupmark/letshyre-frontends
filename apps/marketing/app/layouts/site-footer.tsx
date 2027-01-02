import { Logo } from "@workspace/blocks/logo"
import { useTranslation } from "@workspace/i18n/react"
import { ArrowUpRightIcon } from "lucide-react"
import { Link } from "react-router"

import { ConsentSettings } from "@/components/consent-gate"
import { Container } from "@/components/section"
import { useAppLinks } from "@/hooks/use-app-links"
import { usePagePath } from "@/hooks/use-page-path"
import { usePublished } from "@/hooks/use-published"
import { SocialLinks } from "@/components/social-links"
import { NewsletterForm } from "@/features/newsletter"
import { env } from "@/lib/env"
import { SITE } from "@/lib/seo/site"

import { FOOTER_COLUMNS } from "./site-footer-links"
import { SiteLanguageSwitcher } from "./site-header-language"

export function SiteFooter() {
  const { t } = useTranslation("common")
  const published = usePublished()
  const links = useAppLinks()
  const pagePath = usePagePath()

  return (
    <footer className="border-t print:hidden [&:lang(ko)]:break-keep">
      <Container className="flex flex-col gap-8 pt-10 pb-24 sm:gap-10 sm:pt-14">
        <div className="grid grid-cols-1 gap-10 wrap-anywhere lg:grid-cols-12 lg:gap-8">
          <div className="flex max-w-sm flex-col gap-3 lg:col-span-4">
            <Link
              to={pagePath("home")}
              className="w-fit rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <Logo label={t("nav.logoAlt")} />
            </Link>
            <p className="text-sm/6 text-pretty text-muted-foreground">
              {t("footer.tagline")}
            </p>
            <a
              href={`mailto:${SITE.email}`}
              className="more-link flex min-h-10 w-fit items-center text-sm"
            >
              {SITE.email}
            </a>
          </div>

          <nav
            aria-label={t("footer.nav")}
            className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4 lg:col-span-8"
          >
            {FOOTER_COLUMNS.map((column) => (
              <div
                key={column.id}
                className="flex min-w-0 flex-col gap-2 wrap-anywhere"
              >
                <p id={`footer-${column.id}`} className="text-sm font-semibold">
                  {t(column.title)}
                </p>
                <ul
                  aria-labelledby={`footer-${column.id}`}
                  className="flex flex-col"
                >
                  {column.links
                    .filter((item) => !("page" in item) || published(item.page))
                    .map((item) => (
                      <li key={item.label}>
                        <Link
                          to={
                            "app" in item
                              ? links[item.app]
                              : pagePath(item.page)
                          }
                          className="group/link site-footer-link"
                        >
                          {t(item.label)}
                          {"app" in item && (
                            <>
                              <ArrowUpRightIcon
                                aria-hidden
                                className="ms-1 mt-0.5 size-3.5 shrink-0 text-brand-text motion-safe:transition-transform motion-safe:group-hover/link:-translate-y-0.5 rtl:-scale-x-100"
                              />
                              <span className="sr-only">
                                {t("footer.opensApp")}
                              </span>
                            </>
                          )}
                        </Link>
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <NewsletterForm />

        <div className="flex flex-col-reverse gap-4 border-t pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 wrap-anywhere">
            <p className="text-sm text-muted-foreground">
              {t("copyright", { year: new Date().getFullYear() })}
            </p>
            <ConsentSettings />
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            {env.VITE_LANGUAGE_SWITCHER && (
              <>
                <SiteLanguageSwitcher
                  side="top"
                  className="-ms-2.5 h-auto max-w-full py-2 wrap-anywhere whitespace-normal"
                />
                <span
                  aria-hidden
                  className="hidden h-5 w-px bg-border sm:block"
                />
              </>
            )}
            <SocialLinks />
          </div>
        </div>
      </Container>
    </footer>
  )
}
