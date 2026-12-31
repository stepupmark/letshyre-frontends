import { logout } from "@workspace/auth"
import { useSession } from "@workspace/auth/react"
import { NavigationProgress } from "@workspace/blocks/navigation-progress"
import { SkipLink } from "@workspace/blocks/skip-link"
import { useEffect, type ReactNode } from "react"
import { Outlet } from "react-router"
import { SidebarInset, SidebarProvider } from "@workspace/ui/components/sidebar"
import { TooltipProvider } from "@workspace/ui/components/tooltip"

import { useIdleTimeout } from "@/hooks/use-idle-timeout"
import { api } from "@/lib/api"
import type { NavBadges } from "@/lib/navigation"
import { endSession } from "@/lib/session"
import type { SearchSource } from "@/lib/search"

import { AppHeader } from "./app-header"
import { AppSidebar } from "./app-sidebar"

const IDLE_TIMEOUT_MS = 30 * 60_000

// below this the sidebar starts as icons so tables keep their width
const WIDE_SCREEN = "(min-width: 1280px)"

// SidebarProvider writes this cookie on every toggle but never reads it
const startsOpen = () =>
  window.matchMedia(WIDE_SCREEN).matches &&
  !document.cookie.split("; ").includes("sidebar_state=false")

export function AppShell({
  account,
  notice,
  searches,
  badges,
}: {
  account: ReactNode
  /** Platform-wide state every page should show. */
  notice?: ReactNode
  searches: SearchSource[]
  badges: NavBadges
}) {
  useIdleTimeout(IDLE_TIMEOUT_MS, () => {
    // not awaited, so a slow server can't keep the panel on screen
    void logout(api)
    endSession("idle")
  })
  // signed out in another tab
  const signedOut = useSession().status === "guest"
  useEffect(() => {
    if (signedOut) endSession()
  }, [signedOut])

  return (
    <TooltipProvider>
      <SidebarProvider defaultOpen={startsOpen()}>
        <SkipLink>Skip to content</SkipLink>
        <NavigationProgress label="Loading page" />
        <AppSidebar badges={badges} />
        {/* SidebarInset is the <main> landmark */}
        <SidebarInset className="min-w-0">
          <AppHeader account={account} searches={searches} />
          {notice}
          <div
            id="main"
            tabIndex={-1}
            className="mx-auto w-full max-w-screen-2xl flex-1 p-4 outline-none md:p-6"
          >
            <Outlet />
          </div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  )
}
