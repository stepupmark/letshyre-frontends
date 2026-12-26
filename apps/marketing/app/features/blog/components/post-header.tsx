import { LogoMark } from "@workspace/blocks/logo"
import { localePath } from "@workspace/i18n"
import { useLocale, useTranslation } from "@workspace/i18n/react"
import { ChevronRightIcon } from "lucide-react"
import type { ReactNode } from "react"
import { Link } from "react-router"

import { AUTHORS } from "@/lib/blog/authors"
import { tagPath, topicPath } from "@/lib/blog/paths"
import type { Post, Tag } from "@/lib/blog/post"

import { BlogCrumbs } from "./blog-crumbs"
import { PostCover } from "./post-cover"
import { PostByFacts } from "./post-facts"

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()

// a straight apostrophe stands out at this size
const curly = (text: string) => text.replace(/(\p{L})'(?=\p{L})/gu, "$1’")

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
        <PostByFacts post={post} />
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

  return (
    <header>
      <div className="dashed-b flex min-h-16 flex-wrap items-center gap-x-3 gap-y-2 py-4 text-sm print:hidden">
        <div className="flex items-center gap-2 font-medium">
          <BlogCrumbs />
          <ChevronRightIcon
            aria-hidden
            className="size-4 text-muted-foreground rtl:-scale-x-100"
          />
          <Link
            to={localePath(lang, topicPath(post.topic))}
            prefetch="intent"
            className="hover:underline"
          >
            {t(`topics.${post.topic}`)}
          </Link>
        </div>
        {tags.length > 0 && (
          <ul className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <li key={tag}>
                <Link
                  to={localePath(lang, tagPath(tag))}
                  prefetch="intent"
                  className="block rounded-full border px-3 py-1 transition-colors duration-200 outline-none hover:border-brand/40 hover:text-brand-text focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transition-none"
                >
                  {t(`tags.${tag}`)}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="flex flex-col gap-5 py-6 sm:pt-8 sm:pb-10 lg:pe-12">
        <h1 className="text-4xl/display sm:text-5xl/display font-semibold tracking-tight text-balance">
          {curly(post.title)}
        </h1>
        <p className="max-w-prose text-pretty text-muted-foreground sm:text-lg">
          {curly(post.description)}
        </p>
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <Byline post={post} />
          {actions && (
            <div className="flex flex-wrap items-center gap-2 max-sm:-ms-2.5 sm:-me-2.5 print:hidden">
              {actions}
            </div>
          )}
        </div>
        {post.cover && (
          <PostCover
            post={post}
            priority
            className="mt-3 aspect-video grid-rows-1 rounded-lg border max-sm:hidden [&_img]:object-contain"
          />
        )}
      </div>
    </header>
  )
}
