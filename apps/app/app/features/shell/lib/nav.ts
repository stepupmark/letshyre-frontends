import {
  BookOpen,
  BriefcaseBusiness,
  ClipboardList,
  Building2,
  CreditCard,
  FilePlus2,
  House,
  LayoutDashboard,
  Link2,
  MailPlus,
  MessageCircleQuestion,
  Search,
  SquareUser,
  Trophy,
  UserRoundCheck,
  UserRoundSearch,
  Users,
  type LucideIcon,
} from "lucide-react"
import { href, matchPath } from "react-router"

import type { RoutePattern } from "@/lib/app-paths"

export interface NavItem {
  key:
    | "dashboard"
    | "postJob"
    | "jobs"
    | "candidatePool"
    | "findCandidates"
    | "unlocked"
    | "invitations"
    | "companyProfile"
    | "team"
    | "sharedLinks"
    | "billing"
    | "home"
    | "findJobs"
    | "applications"
    | "scorecards"
    | "profile"
    | "interviewGuide"
    | "assistant"
  to: string
  icon: LucideIcon
  /** route patterns it is also active under */
  match?: RoutePattern[]
  /** an action, kept above the groups */
  primary?: boolean
}

export interface NavGroup {
  key: "hiring" | "company" | "you" | "help"
  items: NavItem[]
}

export const NAV = {
  employer: [
    {
      key: "hiring",
      items: [
        {
          key: "dashboard",
          to: href("/employer/dashboard"),
          icon: LayoutDashboard,
        },
        {
          key: "postJob",
          to: href("/employer/jobs/new"),
          icon: FilePlus2,
          primary: true,
        },
        {
          key: "jobs",
          to: href("/employer/jobs"),
          icon: BriefcaseBusiness,
        },
        {
          key: "candidatePool",
          to: href("/employer/candidates"),
          icon: Users,
        },
        {
          key: "findCandidates",
          to: href("/employer/find-candidates"),
          icon: UserRoundSearch,
        },
        {
          key: "unlocked",
          to: href("/employer/candidates/unlocked"),
          icon: UserRoundCheck,
          match: ["/employer/candidates/:candidateId"],
        },
        {
          key: "invitations",
          to: href("/employer/invitations"),
          icon: MailPlus,
        },
      ],
    },
    {
      key: "company",
      items: [
        {
          key: "companyProfile",
          to: href("/employer/company"),
          icon: Building2,
        },
        {
          key: "sharedLinks",
          to: href("/employer/shared-links"),
          icon: Link2,
        },
        {
          key: "billing",
          to: href("/employer/invoices"),
          icon: CreditCard,
          match: ["/employer/billing"],
        },
      ],
    },
    {
      key: "help",
      items: [
        {
          key: "assistant",
          to: href("/employer/assistant"),
          icon: MessageCircleQuestion,
        },
      ],
    },
  ],
  candidate: [
    {
      key: "you",
      items: [
        { key: "home", to: href("/candidate/home"), icon: House },
        { key: "findJobs", to: href("/candidate/jobs"), icon: Search },
        {
          key: "applications",
          to: href("/candidate/applications"),
          icon: ClipboardList,
        },
        {
          key: "scorecards",
          to: href("/candidate/scorecards"),
          icon: Trophy,
        },
        { key: "profile", to: href("/candidate/profile"), icon: SquareUser },
      ],
    },
    {
      key: "help",
      items: [
        {
          key: "interviewGuide",
          to: href("/candidate/interview-guide"),
          icon: BookOpen,
        },
        {
          key: "assistant",
          to: href("/candidate/assistant"),
          icon: MessageCircleQuestion,
        },
      ],
    },
  ],
} satisfies Record<string, NavGroup[]>

export type Area = keyof typeof NAV

const ITEMS = Object.values(NAV).flatMap((groups: NavGroup[]) =>
  groups.flatMap((group) => group.items)
)

const depth = (item: NavItem, pathname: string) =>
  Math.max(
    0,
    ...[item.to, ...(item.match ?? [])]
      .filter((path) => matchPath({ path, end: false }, pathname))
      .map((path) => path.length)
  )

/** Active when no other item matches the pathname more specifically. */
export const isActive = (item: NavItem, pathname: string) => {
  const own = depth(item, pathname)
  return own > 0 && ITEMS.every((other) => depth(other, pathname) <= own)
}

export const homeOf = (area: Area) => NAV[area][0]?.items[0]?.to ?? "/"

/** Set on a route as `handle: { crumb: "jobs" }`. */
export interface Crumb {
  crumb?: NavItem["key"]
  /** the page links back to somewhere closer than its section */
  ownBack?: boolean
}

export function findNav(area: Area, key: NavItem["key"]) {
  for (const group of NAV[area] as NavGroup[]) {
    const item = group.items.find((i) => i.key === key)
    if (item) return { group, item }
  }
}
