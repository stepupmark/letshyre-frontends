import { Logo } from "@workspace/blocks/logo"
import { dirFor } from "@workspace/i18n"
import { useLocale, useTranslation } from "@workspace/i18n/react"
import { Button, buttonVariants } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@workspace/ui/components/sheet"
import {
  type ComponentProps,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react"
import { Link } from "react-router"
import { MenuIcon, XIcon } from "lucide-react"

import { env } from "@/lib/env"
import { usePublished } from "@/hooks/use-published"
import { useAppLinks } from "@/hooks/use-app-links"
import { usePagePath } from "@/hooks/use-page-path"
import { SITE } from "@/lib/seo/site"

import { FOOTER_COLUMNS } from "./site-footer-links"
import { SiteLanguageSwitcher } from "./site-header-language"
import {
  type NavItem,
  useCurrent,
  useNavItems,
  useProductItems,
} from "./site-header-nav"

export function SiteHeaderMenu({ className }: { className?: string }) {
  const links = useAppLinks()
  const published = usePublished()
  const pagePath = usePagePath()
  const { t } = useTranslation("common")
  const lang = useLocale()
  const current = useCurrent()
  const productItems = useProductItems()
  const navItems = useNavItems()
  const [open, setOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const close = () => {
    setOpen(false)
  }

  // the trigger hides once the desktop nav fits, so the sheet shouldn't linger
  useEffect(() => {
    if (!open) return
    const onResize = () => {
      if (!triggerRef.current?.offsetParent) setOpen(false)
    }
    window.addEventListener("resize", onResize)
    return () => {
      window.removeEventListener("resize", onResize)
    }
  }, [open])

  const navLink = (item: NavItem) => (
    <MenuLink
      key={item.id}
      to={pagePath(item.page)}
      aria-current={current(item)}
      onClick={close}
      data-current={current(item) ? "" : undefined}
    >
      {t(item.label)}
    </MenuLink>
  )

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            ref={triggerRef}
            variant="ghost"
            size="icon-lg"
            className={cn("max-sm:size-11", className)}
          />
        }
        aria-label={t("nav.toggle")}
      >
        <MenuIcon className="size-6" />
      </SheetTrigger>
      <SheetContent
        side={dirFor(lang) === "rtl" ? "left" : "right"}
        showCloseButton={false}
        className="w-full gap-0 sm:max-w-sm"
      >
        <SheetHeader className="h-16 flex-row items-center justify-between border-b px-4 py-0">
          <Logo label={SITE.name} />
          <SheetTitle className="sr-only">{t("nav.siteNavigation")}</SheetTitle>
          <SheetClose
            render={
              <Button
                variant="ghost"
                size="icon-lg"
                className="max-sm:size-11"
              />
            }
            aria-label={t("nav.close")}
          >
            <XIcon className="size-6" />
          </SheetClose>
        </SheetHeader>

        <div className="flex flex-1 flex-col gap-6 overflow-y-auto p-3">
          <nav aria-label={t("nav.mobileAria")} className="flex flex-col gap-6">
            <MenuGroup title={t("footer.company")}>
              {navItems.map(navLink)}
            </MenuGroup>
            <MenuGroup title={t("nav.guides")}>
              {productItems.map(navLink)}
            </MenuGroup>
          </nav>

          <MenuGroup title={t("footer.candidates")}>
            {FOOTER_COLUMNS[1].links
              .filter(
                (link) =>
                  "app" in link ||
                  (link.page === "download" && published(link.page))
              )
              .map((link) => (
                <MenuLink
                  key={link.label}
                  to={"app" in link ? links[link.app] : pagePath(link.page)}
                  onClick={close}
                >
                  {t(link.label)}
                </MenuLink>
              ))}
          </MenuGroup>

          {env.VITE_LANGUAGE_SWITCHER && (
            <div className="flex items-center justify-between gap-3 border-t px-3 pt-4">
              <span className="text-sm text-muted-foreground">
                {t("nav.language")}
              </span>
              <SiteLanguageSwitcher />
            </div>
          )}
        </div>

        <SheetFooter className="border-t">
          <a href={links.getStarted} className={buttonVariants({ size: "lg" })}>
            {t("nav.getStarted")}
          </a>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

function MenuLink({ className, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn(
        "flex min-h-12 items-center rounded-md border-s-2 border-transparent px-3 text-base font-medium text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 data-current:rounded-s-none data-current:border-s-brand data-current:text-foreground",
        className
      )}
      {...props}
    />
  )
}

function MenuGroup({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  return (
    <section className="flex flex-col">
      <h2 className="px-3 pb-1 text-xs font-medium text-muted-foreground">
        {title}
      </h2>
      {children}
    </section>
  )
}
