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
import { useAppLinks } from "@/hooks/use-app-links"
import { usePagePath } from "@/hooks/use-page-path"
import { SITE } from "@/lib/seo/site"

import { SiteLanguageSwitcher } from "./site-header-language"
import {
  type NavItem,
  useCurrent,
  useNavItems,
  useProductItems,
} from "./site-header-nav"

export function SiteHeaderMenu({ className }: { className?: string }) {
  const links = useAppLinks()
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
            className={cn("size-11", className)}
          />
        }
        aria-label={t("nav.toggle")}
      >
        <MenuIcon className="size-6" />
      </SheetTrigger>
      <SheetContent
        side={dirFor(lang) === "rtl" ? "left" : "right"}
        showCloseButton={false}
        className="gap-0 data-[side=left]:w-full data-[side=right]:w-full motion-reduce:transition-none"
      >
        <SheetHeader className="h-16 flex-row items-center justify-between border-b px-4 py-0">
          <Logo label={SITE.name} />
          <SheetTitle className="sr-only">{t("nav.siteNavigation")}</SheetTitle>
          <SheetClose
            render={
              <Button variant="ghost" size="icon-lg" className="size-11" />
            }
            aria-label={t("nav.close")}
          >
            <XIcon className="size-6" />
          </SheetClose>
        </SheetHeader>

        <div className="flex flex-1 flex-col gap-5 overflow-y-auto overscroll-contain p-4">
          <nav aria-label={t("nav.mobileAria")} className="flex flex-col gap-4">
            <div>{navItems.map(navLink)}</div>
            <MenuGroup title={t("nav.guides")}>
              {productItems.map(navLink)}
            </MenuGroup>
            <MenuGroup title={t("nav.getStarted")}>
              <MenuLink
                to={links.employerRegister}
                reloadDocument
                onClick={close}
              >
                {t("footer.links.employerRegister")}
              </MenuLink>
              <MenuLink
                to={links.candidateRegister}
                reloadDocument
                onClick={close}
              >
                {t("footer.links.candidateRegister")}
              </MenuLink>
            </MenuGroup>
          </nav>

          {env.VITE_LANGUAGE_SWITCHER && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t px-3 pt-4">
              <span className="text-sm text-muted-foreground">
                {t("nav.language")}
              </span>
              <SiteLanguageSwitcher />
            </div>
          )}
        </div>

        <SheetFooter className="border-t pb-[max(1rem,env(safe-area-inset-bottom))]">
          <a
            href={links.getStarted}
            className={buttonVariants({ size: "lg", className: "site-action" })}
          >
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
        "flex min-h-11 items-center rounded-lg px-3 py-2 text-base font-medium wrap-anywhere outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring aria-[current]:bg-brand-muted aria-[current]:text-brand-text motion-safe:transition-colors",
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
    <section className="flex flex-col border-t pt-4">
      <h2 className="px-3 pb-1 text-sm font-semibold text-muted-foreground">
        {title}
      </h2>
      {children}
    </section>
  )
}
