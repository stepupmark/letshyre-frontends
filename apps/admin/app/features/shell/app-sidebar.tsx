import { Logo } from "@workspace/blocks/logo"
import { Link, NavLink, useLocation } from "react-router"
import { ChevronRight } from "lucide-react"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@workspace/ui/components/collapsible"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
} from "@workspace/ui/components/sidebar"

import { formatNumber } from "@/lib/format"
import { navigation, type NavBadges, type NavItem } from "@/lib/navigation"

function isActive(pathname: string, url: string, exact: boolean) {
  return exact
    ? pathname === url
    : pathname === url || pathname.startsWith(`${url}/`)
}

const badgeLabel = (count: number) => (count > 99 ? "99+" : formatNumber(count))

function NavEntry({ item, count }: { item: NavItem; count?: number }) {
  const { pathname } = useLocation()

  if (!item.items?.length) {
    const pending = count ? `${formatNumber(count)} pending` : undefined
    return (
      <SidebarMenuItem>
        <SidebarMenuButton
          tooltip={pending ? `${item.title} · ${pending}` : item.title}
          isActive={isActive(pathname, item.url, item.url === "/dashboard")}
          className="data-active:bg-brand-muted data-active:text-brand-text"
          render={<NavLink to={item.url} end={item.url === "/dashboard"} />}
        >
          <item.icon />
          <span>{item.title}</span>
          {pending && <span className="sr-only">, {pending}</span>}
        </SidebarMenuButton>
        {count ? (
          <SidebarMenuBadge aria-hidden>{badgeLabel(count)}</SidebarMenuBadge>
        ) : null}
      </SidebarMenuItem>
    )
  }

  return (
    <Collapsible
      defaultOpen={isActive(pathname, item.url, false)}
      className="group/collapsible"
      render={<SidebarMenuItem />}
    >
      <CollapsibleTrigger
        render={
          <SidebarMenuButton
            tooltip={item.title}
            isActive={isActive(pathname, item.url, false)}
            className="data-active:bg-transparent data-active:text-brand-text group-data-[collapsible=icon]:data-active:bg-brand-muted"
          />
        }
      >
        <item.icon />
        <span>{item.title}</span>
        <ChevronRight className="ms-auto transition-transform duration-200 group-data-open/collapsible:rotate-90" />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <SidebarMenuSub>
          {item.items.map((sub) => (
            <SidebarMenuSubItem key={sub.url}>
              <SidebarMenuSubButton
                isActive={pathname === sub.url}
                className="data-active:bg-brand-muted data-active:text-brand-text"
                render={<NavLink to={sub.url} end />}
              >
                <span>{sub.title}</span>
              </SidebarMenuSubButton>
            </SidebarMenuSubItem>
          ))}
        </SidebarMenuSub>
      </CollapsibleContent>
    </Collapsible>
  )
}

export function AppSidebar({ badges }: { badges: NavBadges }) {
  return (
    <Sidebar collapsible="icon" role="navigation" aria-label="Main navigation">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              render={<Link to="/dashboard" aria-label="LetsHyre dashboard" />}
            >
              <Logo label="" className="group-data-[collapsible=icon]:hidden" />
              <img
                src="/icon.png"
                alt=""
                className="hidden size-8 rounded-md group-data-[collapsible=icon]:block"
              />
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        {navigation.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
            <SidebarMenu>
              {group.items.map((item) => (
                <NavEntry key={item.url} item={item} count={badges[item.url]} />
              ))}
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  )
}
