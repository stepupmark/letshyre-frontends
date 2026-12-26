import { useTranslation } from "@workspace/i18n/react"

import { useActiveSection } from "@/hooks/use-active-section"
import type { Heading } from "@/lib/blog/post"

export function PostToc({ headings }: { headings: readonly Heading[] }) {
  const { t } = useTranslation("blog")
  const active = useActiveSection(headings.map((heading) => heading.id))

  return (
    <nav
      aria-label={t("post.toc")}
      className="sticky top-18 pt-5 pb-14 text-xs"
    >
      <p className="font-medium">{t("post.toc")}</p>
      <ul className="mt-4">
        {headings.map(({ id, text }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-current={id === active ? "location" : undefined}
              className="block border-s py-1.5 ps-4 text-pretty text-muted-foreground transition-colors duration-200 outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-[current=location]:border-brand aria-[current=location]:font-medium aria-[current=location]:text-foreground motion-reduce:transition-none"
            >
              {text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
