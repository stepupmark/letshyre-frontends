import { localePath } from "@workspace/i18n"
import { useLocale } from "@workspace/i18n/react"
import { BookOpenCheckIcon, BotMessageSquareIcon } from "lucide-react"
import { useLocation } from "react-router"

import { usePublished } from "@/hooks/use-published"
import { PAGES } from "@/lib/pages"

const PRODUCT_ITEMS = [
  {
    id: "interviewGuide",
    label: "nav.interviewGuide",
    description: "nav.interviewGuideDesc",
    icon: BotMessageSquareIcon,
    page: "interview",
  },
  {
    id: "candidateGuide",
    label: "nav.candidateGuide",
    description: "nav.candidateGuideDesc",
    icon: BotMessageSquareIcon,
    page: "candidateGuide",
  },
  {
    id: "employerGuide",
    label: "nav.employerGuide",
    description: "nav.employerGuideDesc",
    icon: BookOpenCheckIcon,
    page: "employerGuide",
  },
] as const

export function useProductItems() {
  const published = usePublished()
  return PRODUCT_ITEMS.filter((item) => published(item.page))
}

const NAV_ITEMS = [
  { id: "pricing", label: "nav.pricing", page: "pricing" },
  { id: "download", label: "footer.links.downloadApp", page: "download" },
  { id: "blog", label: "nav.blog", page: "blog" },
  { id: "about", label: "nav.about", page: "about" },
  { id: "contact", label: "nav.contact", page: "contact" },
] as const

export function useNavItems() {
  const published = usePublished()
  return NAV_ITEMS.filter((item) => published(item.page))
}

export type NavItem =
  (typeof PRODUCT_ITEMS)[number] | (typeof NAV_ITEMS)[number]

// Prerendered paths may include a trailing slash.
export function useCurrent() {
  const lang = useLocale()
  const pathname = useLocation().pathname.replace(/(.)\/$/, "$1")

  return (item: NavItem): "page" | "true" | undefined => {
    const path = localePath(lang, PAGES[item.page].path)
    if (path === pathname) return "page"
    return item.page === "blog" && pathname.startsWith(`${path}/`)
      ? "true"
      : undefined
  }
}
