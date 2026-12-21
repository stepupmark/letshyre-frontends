import { LOCALES } from "@workspace/i18n"

import { NotFoundPage } from "@/layouts/not-found-page"
import { publishedByLocale } from "@/lib/page-data.server"
import seo from "@/locales/en/seo.json"

export const loader = () => {
  const published = publishedByLocale()
  return {
    publishedByLocale: published,
    locales: LOCALES.filter((lang) => published[lang]?.includes("home")),
  }
}

// prerendered to /404/index.html, which the server serves for every unknown URL
export const meta = () => [
  { title: seo.notFound.title },
  { name: "description", content: seo.notFound.description },
  { name: "robots", content: "noindex, follow" },
  { name: "lh-status", content: "404" },
]

export default function NotFound() {
  return <NotFoundPage />
}
