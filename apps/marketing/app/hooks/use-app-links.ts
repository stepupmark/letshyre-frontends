import { useLocale } from "@workspace/i18n/react"

import { appLinks } from "@/lib/app-links"

export const useAppLinks = () => appLinks(useLocale())
