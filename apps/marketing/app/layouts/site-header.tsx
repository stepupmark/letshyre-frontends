import { Logo } from "@workspace/blocks/logo"
import { useLocale, useTranslation } from "@workspace/i18n/react"
import { buttonVariants } from "@workspace/ui/components/button"
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@workspace/ui/components/navigation-menu"
import { useEffect, useRef, useState } from "react"
import { Link } from "react-router"

import { Container } from "@/components/section"
import { usePagePath } from "@/hooks/use-page-path"
import { useAppLinks } from "@/hooks/use-app-links"

import { useCompactNav } from "./site-header-compact"
import { SiteLanguageSwitcher } from "./site-header-language"
import { SiteHeaderMenu } from "./site-header-menu"
import { useCurrent, useNavItems, useProductItems } from "./site-header-nav"

function useScrolled() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const update = () => {
      setScrolled(window.scrollY > 0)
    }
    update()
    window.addEventListener("scroll", update, { passive: true })
    return () => {
      window.removeEventListener("scroll", update)
    }
  }, [])

  return scrolled
}

export function SiteHeader() {
  const links = useAppLinks()
  const { t } = useTranslation("common")
  const lang = useLocale()
  const current = useCurrent()
  const productItems = useProductItems()
  const navItems = useNavItems()
  const rowRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const compact = useCompactNav(rowRef, listRef, lang)
  const scrolled = useScrolled()
  const pagePath = usePagePath()
  const productCurrent = productItems.some((item) => current(item))

  return (
    <header
      data-compact={compact || undefined}
      data-scrolled={scrolled || undefined}
      className="group/header sticky top-0 z-40 border-b border-transparent bg-background data-scrolled:border-border data-scrolled:shadow-xs motion-safe:transition-[border-color,box-shadow] print:hidden"
    >
      <Container>
        <div
          ref={rowRef}
          className="flex h-16 items-center gap-4 lg:h-18 lg:gap-5"
        >
          <div className="flex min-w-max flex-1 basis-0">
            <Link
              to={pagePath("home")}
              className="shrink-0 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <Logo
                label={t("nav.logoAlt")}
                className="max-sm:h-[min(1.5rem,9vw)] lg:h-7"
              />
            </Link>
          </div>

          <NavigationMenu
            align="center"
            aria-label={t("nav.primaryAria")}
            className="hidden min-w-0 flex-initial self-stretch lg:flex lg:group-data-compact/header:hidden"
          >
            <NavigationMenuList
              ref={listRef}
              className="min-w-0 gap-1 self-stretch overflow-hidden"
            >
              {navItems.map((item) => (
                <NavigationMenuItem key={item.id} className="shrink-0">
                  <Link
                    to={pagePath(item.page)}
                    prefetch="intent"
                    aria-current={current(item)}
                    data-current={current(item) ? "" : undefined}
                    className="site-nav-link"
                  >
                    {t(item.label)}
                  </Link>
                </NavigationMenuItem>
              ))}

              <NavigationMenuItem className="shrink-0">
                <NavigationMenuTrigger
                  data-current={productCurrent || undefined}
                  className="site-nav-link"
                >
                  {t("nav.guides")}
                </NavigationMenuTrigger>
                <NavigationMenuContent className="w-88 p-1.5">
                  <ul className="flex flex-col gap-0.5">
                    {productItems.map((item) => (
                      <li key={item.id}>
                        <NavigationMenuLink
                          render={
                            <Link to={pagePath(item.page)} prefetch="intent" />
                          }
                          active={current(item) === "page"}
                          closeOnClick
                          className="items-start gap-3 p-3 focus-visible:bg-brand-muted motion-reduce:transition-none"
                        >
                          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-muted text-brand-text">
                            <item.icon aria-hidden className="size-4.5" />
                          </span>
                          <span className="flex flex-col gap-0.5">
                            <span className="font-medium">{t(item.label)}</span>
                            <span className="text-muted-foreground">
                              {t(item.description)}
                            </span>
                          </span>
                        </NavigationMenuLink>
                      </li>
                    ))}
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>

          <div className="flex flex-1 basis-0 items-center justify-end gap-1 sm:gap-2">
            <SiteLanguageSwitcher
              display="code"
              closeOnScroll
              className="hidden sm:inline-flex lg:hidden"
            />
            <SiteLanguageSwitcher
              closeOnScroll
              className="hidden lg:inline-flex"
            />
            <a
              href={links.getStarted}
              className={buttonVariants({
                size: "lg",
                className: "site-action max-sm:hidden",
              })}
            >
              {t("nav.getStarted")}
            </a>
            <SiteHeaderMenu className="lg:hidden lg:group-data-compact/header:inline-flex" />
          </div>
        </div>
      </Container>
    </header>
  )
}
