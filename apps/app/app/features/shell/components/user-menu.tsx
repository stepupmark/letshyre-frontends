import { useSession } from "@workspace/auth/react"
import { LOCALE_NAMES } from "@workspace/i18n"
import { useTranslation } from "@workspace/i18n/react"
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@workspace/ui/components/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@workspace/ui/components/sidebar"
import {
  ChevronsUpDown,
  Keyboard,
  Languages,
  Lightbulb,
  LogOut,
  UserRound,
} from "lucide-react"
import { useState } from "react"
import { href } from "react-router"

import { env } from "@/lib/env"
import { APP_LOCALES, locale } from "@/lib/i18n"
import { useGo } from "@/lib/navigation"
import { displayName, initials } from "@/lib/user-name"

import { useSignOut } from "../hooks/use-sign-out"
import type { Area } from "../lib/nav"
import { restartTips } from "../lib/tips"
import { LanguageDialog } from "./language-dialog"

export function UserMenu({
  area,
  photo,
  onOpenShortcuts,
}: {
  area: Area
  photo?: string | null
  onOpenShortcuts: () => void
}) {
  const { t } = useTranslation("shell")
  const session = useSession()
  const go = useGo()
  const { leaving, signOut } = useSignOut()
  const [choosing, setChoosing] = useState(false)
  if (session.status !== "signed-in") return null

  const { user } = session
  const email = typeof user.email === "string" ? user.email : undefined
  const name = displayName(user)
  const employer = area === "employer"
  const profile = employer
    ? href("/employer/company")
    : href("/candidate/profile")

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={<SidebarMenuButton size="lg" aria-label={t("user.menu")} />}
          >
            <Avatar aria-hidden="true">
              {photo && <AvatarImage src={photo} alt="" />}
              <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                {initials(name)}
              </AvatarFallback>
            </Avatar>
            <span className="grid min-w-0 flex-1 text-start">
              <span className="truncate text-sm font-medium">{name}</span>
              <span className="truncate text-xs text-muted-foreground">
                {t(`user.role.${area}`)}
              </span>
            </span>
            <ChevronsUpDown
              aria-hidden="true"
              className="ms-auto size-4 text-muted-foreground transition-opacity group-data-popup-open/menu-button:opacity-60 motion-reduce:transition-none"
            />
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="start" className="w-60">
            {email && (
              <>
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="truncate">
                    {email}
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
              </>
            )}
            <DropdownMenuItem
              onClick={() => {
                go(profile)
              }}
            >
              <UserRound />
              {employer ? t("nav.companyProfile") : t("user.profile")}
            </DropdownMenuItem>
            {env.VITE_LANGUAGE_SWITCHER && APP_LOCALES.length > 1 && (
              <DropdownMenuItem
                onClick={() => {
                  setChoosing(true)
                }}
              >
                <Languages />
                {t("user.language")}
                <span
                  lang={locale}
                  className="ms-auto truncate text-xs text-muted-foreground"
                >
                  {LOCALE_NAMES[locale]}
                </span>
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onClick={onOpenShortcuts}>
              <Keyboard />
              {t("user.shortcuts")}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={restartTips}>
              <Lightbulb />
              {t("user.tips")}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              closeOnClick={false}
              disabled={leaving}
              onClick={() => void signOut()}
            >
              <LogOut />
              {leaving ? t("user.signingOut") : t("user.signOut")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        {choosing && <LanguageDialog open onOpenChange={setChoosing} />}
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
