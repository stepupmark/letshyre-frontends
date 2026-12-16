import { localePath } from "@workspace/i18n"
import { useLocale, useTranslation } from "@workspace/i18n/react"
import { ArrowRightIcon } from "lucide-react"
import { useId } from "react"
import { Link } from "react-router"

import { Section, SectionHeader } from "./section"

export interface Reading {
  path: string
  title: string
  text: string
}

export function FurtherReading({ posts }: { posts: readonly Reading[] }) {
  const { t } = useTranslation("common")
  const lang = useLocale()
  const titleId = useId()
  if (!posts.length) return null

  return (
    <Section aria-labelledby={titleId} className="border-t">
      <SectionHeader id={titleId} title={t("furtherReading")} />
      <ul className="mt-8 grid gap-4 md:grid-cols-3">
        {posts.map((post) => (
          <li key={post.path}>
            <Link
              to={localePath(lang, post.path)}
              prefetch="intent"
              className="group flex h-full flex-col gap-2 rounded-xl border p-5 transition-colors hover:bg-muted"
            >
              <span className="font-semibold text-balance">{post.title}</span>
              <span className="text-sm text-pretty text-muted-foreground">
                {post.text}
              </span>
              <ArrowRightIcon
                aria-hidden
                className="mt-auto size-4 text-muted-foreground rtl:-scale-x-100"
              />
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  )
}
