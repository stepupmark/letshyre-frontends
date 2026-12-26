import { useFormat, useTranslation } from "@workspace/i18n/react"
import { Badge } from "@workspace/ui/components/badge"

import type { Post } from "@/lib/blog/post"

function usePostDate() {
  const format = useFormat()
  // publish dates are calendar days, so read them in UTC or the Americas see the day before
  return (iso: string, dateStyle: "long" | "medium") =>
    format.date(iso, { dateStyle, timeZone: "UTC" })
}

function PreviewBadge({ post }: { post: Pick<Post, "preview" | "draft"> }) {
  const { t } = useTranslation("blog")
  if (!post.preview) return null
  return (
    <Badge variant="outline">
      {post.draft ? t("post.draft") : t("post.scheduled")}
    </Badge>
  )
}

export function PostDates({
  post,
}: {
  post: Pick<Post, "publishedAt" | "updatedAt" | "preview" | "draft">
}) {
  const { t } = useTranslation("blog")
  const date = usePostDate()

  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
      <PreviewBadge post={post} />
      <time dateTime={post.publishedAt}>
        {t("post.published", { date: date(post.publishedAt, "long") })}
      </time>
      {post.updatedAt && (
        <>
          <span aria-hidden>·</span>
          <time dateTime={post.updatedAt}>
            {t("post.updated", { date: date(post.updatedAt, "long") })}
          </time>
        </>
      )}
    </p>
  )
}

export function PostFacts({
  post,
}: {
  post: Pick<
    Post,
    "publishedAt" | "updatedAt" | "minutes" | "preview" | "draft"
  >
}) {
  const { t } = useTranslation("blog")
  const date = usePostDate()

  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
      <PreviewBadge post={post} />
      {post.updatedAt ? (
        <time dateTime={post.updatedAt}>
          {t("post.updated", { date: date(post.updatedAt, "medium") })}
        </time>
      ) : (
        <time dateTime={post.publishedAt}>
          {date(post.publishedAt, "medium")}
        </time>
      )}
      <span aria-hidden>·</span>
      <span className="tabular-nums">
        {t("post.readTime", { count: post.minutes })}
      </span>
    </p>
  )
}
