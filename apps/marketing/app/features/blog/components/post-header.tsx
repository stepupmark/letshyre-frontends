import { LogoMark } from "@workspace/blocks/logo"
import { localePath } from "@workspace/i18n"
import { useLocale, useTranslation } from "@workspace/i18n/react"
import { ChevronRightIcon, TimerIcon } from "lucide-react"
import type { ReactNode } from "react"
import { Link } from "react-router"

import { AUTHORS } from "@/lib/blog/authors"
import { tagPath, topicPath } from "@/lib/blog/paths"
import type { Post, Tag } from "@/lib/blog/post"

import { BlogCrumbs } from "./blog-crumbs"
import { PostCover } from "./post-cover"
import { PostDates } from "./post-facts"

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()

function Byline({ post }: { post: Post }) {
  const { t } = useTranslation("blog")
  const author = post.author ? AUTHORS[post.author] : undefined
  const reviewer = post.reviewedBy ? AUTHORS[post.reviewedBy] : undefined

  return (
    <div className="flex min-w-0 items-center gap-3">
      {author ? (
        <span
          aria-hidden
          className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-full border bg-muted text-sm font-medium text-muted-foreground"
        >
          {author.photo ? (
            <img
              src={author.photo}
              alt=""
              width={80}
              height={80}
              className="size-full object-cover"
            />
          ) : (
            initials(author.name)
          )}
        </span>
      ) : (
        <LogoMark label="" className="size-10 shrink-0 rounded-full border" />
      )}
      <div className="flex min-w-0 flex-col gap-0.5">
        <p className="font-medium">
          {author ? (
            <a href={author.url} rel="author" className="hover:underline">
              {t("post.by", { name: author.name, role: author.jobTitle })}
            </a>
          ) : (
            t("post.byTeam")
          )}
        </p>
        {reviewer && (
          <p className="text-sm text-muted-foreground">
            {t("post.reviewedBy", {
              name: reviewer.name,
              role: reviewer.jobTitle,
            })}
          </p>
        )}
      </div>
    </div>
  )
}

export function PostHeader({
  post,
  tags,
  actions,
}: {
  post: Post
  tags: readonly Tag[]
  actions?: ReactNode
}) {
  const { t } = useTranslation("blog")
  const lang = useLocale()
  const chips = [
    { label: t(`topics.${post.topic}`), to: topicPath(post.topic) },
    ...tags.map((tag) => ({ label: t(`tags.${tag}`), to: tagPath(tag) })),
  ]

  return (
    <header>
      <div className="dashed-b flex min-h-16 flex-wrap items-center gap-x-3 gap-y-2 py-4 text-sm print:hidden">
        <span className="font-medium">
          <BlogCrumbs />
        </span>
        <ChevronRightIcon
          aria-hidden
          className="size-4 text-muted-foreground max-sm:hidden rtl:-scale-x-100"
        />
        <ul className="flex flex-wrap gap-2">
          {chips.map(({ label, to }) => (
            <li key={to}>
              <Link
                to={localePath(lang, to)}
                prefetch="intent"
                className="block rounded-full border px-3 py-1 transition-colors duration-200 outline-none hover:border-brand/40 hover:text-brand-text focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transition-none"
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="flex flex-col gap-5 pt-8 pb-6 sm:pt-12 sm:pb-10 lg:pe-12">
        <PostDates post={post} />
        <h1 className="text-4xl/display sm:text-5xl/display font-semibold tracking-tight text-balance">
          {post.title}
        </h1>
        <p className="max-w-prose text-lg/7 text-pretty text-muted-foreground sm:text-xl/8">
          {post.description}
        </p>
        <Byline post={post} />
        <div className="flex min-h-8 flex-wrap items-center gap-x-4 gap-y-2">
          <p className="inline-flex items-center gap-1.5 text-sm font-medium tabular-nums">
            <TimerIcon aria-hidden className="size-4 text-muted-foreground" />
            {t("post.readTime", { count: post.minutes })}
          </p>
          {actions && (
            <div className="flex flex-wrap items-center gap-2 max-sm:-ms-2.5 print:hidden">
              {actions}
            </div>
          )}
        </div>
        {post.cover && (
          <PostCover
            post={post}
            priority
            className="mt-3 rounded-lg border max-sm:hidden"
          />
        )}
      </div>
    </header>
  )
}
