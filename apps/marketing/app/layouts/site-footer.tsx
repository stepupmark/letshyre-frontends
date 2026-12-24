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
      <Container className="flex flex-col gap-10 pt-12 pb-10 sm:pt-16 sm:pb-14">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="flex max-w-sm flex-col gap-4 lg:col-span-4">
            <Link
              to={pagePath("home")}
              className="w-fit rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <Logo label={t("nav.logoAlt")} />
            </Link>
            <p className="text-sm text-pretty text-muted-foreground">
              {t("footer.tagline")}
            </p>
            <a
              href={`mailto:${SITE.email}`}
              className="inline-flex w-fit rounded-sm py-1 text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {SITE.email}
            </a>
          </div>

          <nav
            aria-label={t("footer.nav")}
            className="grid grid-cols-[1fr_1fr] gap-x-6 gap-y-8 sm:grid-cols-[repeat(4,minmax(min-content,1fr))] lg:col-span-8 max-[22.5rem]:[:lang(de),:lang(ml),:lang(nl)]:grid-cols-1"
          >
            {FOOTER_COLUMNS.map((column) => (
              <div
                key={column.id}
                className="flex flex-col gap-3 max-sm:wrap-break-word"
              >
                <p id={`footer-${column.id}`} className="text-sm font-semibold">
                  {t(column.title)}
                </p>
                <ul
                  aria-labelledby={`footer-${column.id}`}
                  className="flex flex-col gap-1"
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
                          className="group/link inline-flex items-center gap-1 rounded-sm py-1 text-sm text-muted-foreground outline-none not-[:lang(en)]:inline-block hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 not-[:lang(en)]:has-[svg]:pe-4.5"
                        >
                          {t(item.label)}
                          {"app" in item && (
                            <>
                              <ArrowUpRightIcon
                                aria-hidden
                                className="size-3.5 opacity-60 transition-transform duration-200 not-[:lang(en)]:ms-1 not-[:lang(en)]:-me-4.5 not-[:lang(en)]:inline group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 motion-reduce:transition-none rtl:-scale-x-100"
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
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <p className="text-sm text-muted-foreground">
              {t("copyright", { year: new Date().getFullYear() })}
            </p>
            <ConsentSettings />
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            {env.VITE_LANGUAGE_SWITCHER && (
              <>
                <SiteLanguageSwitcher side="top" className="-ms-2.5" />
                <span
                  aria-hidden
                  className="hidden h-5 w-px bg-border sm:block"
                />
              </>
            )}
            <SocialLinks />
          </div>
        </div>

        <div
          aria-hidden
          className="reveal aspect-1223/300 w-full bg-linear-to-b from-brand/55 to-brand/10 mask-[url(/footer-logo.webp)] mask-contain mask-center mask-no-repeat max-sm:-mt-4"
        />
      </Container>
    </footer>
  )
}
