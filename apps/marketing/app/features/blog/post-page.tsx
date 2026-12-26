import { localePath } from "@workspace/i18n"
import { useLocale, useTranslation } from "@workspace/i18n/react"
import { Toaster } from "@workspace/ui/components/sonner"
import { lazy, Suspense, useEffect } from "react"

import { BackToTop } from "@/components/back-to-top"
import { ReadProgress } from "@/components/read-progress"
import { Container } from "@/components/section"
import { useHydrated } from "@/hooks/use-hydrated"
import { useLightPrint } from "@/hooks/use-light-print"
import { postPath } from "@/lib/blog/paths"
import type { Post, PostSummary, Tag } from "@/lib/blog/post"
import { absUrl } from "@/lib/seo/site"

import { mdxComponents } from "./components/mdx"
import { PostCta } from "./components/post-cta"
import { PostHeader } from "./components/post-header"
import { PostNeighbours } from "./components/post-neighbours"
import { PostNote } from "./components/post-note"
import { PostShare } from "./components/post-share"
import { PostSeries } from "./components/post-series"
import { PostSources } from "./components/post-sources"
import { PostToc } from "./components/post-toc"
import { RelatedPosts } from "./components/related-posts"
import { SaveButton } from "./components/save-button"
import { usePostBody } from "./hooks/use-post-body"
import { useReadingPosition } from "./hooks/use-reading-position"
import { inlineCtaHeading, InlineCtaSlot } from "./lib/cta"
import { POST_BODY_ID } from "./lib/post-body"
import { rememberAudience } from "./lib/reader"
import { SourcesContext } from "./lib/sources"
import { TermsContext } from "./lib/terms"

// only the browser can read aloud or select text, so neither ships in the page's first load
const ListenButton = lazy(() => import("./components/listen-button"))
const QuoteShare = lazy(() => import("./components/quote-share"))

type PostLink = Pick<Post, "slug" | "title">
type Terms = Readonly<Record<string, { term: string; short: string }>>

function PostBody({
  post,
  terms,
  before,
}: {
  post: Post
  terms: Terms
  before?: string
}) {
  const Body = usePostBody(post.lang, post.slug)
  return (
    <SourcesContext value={post.sources}>
      <TermsContext value={terms}>
        <InlineCtaSlot
          value={before ? { before, audience: post.audience } : undefined}
        >
          {/* eslint-disable-next-line react-hooks/static-components -- cached per post, so it never changes identity */}
          <Body components={mdxComponents} />
        </InlineCtaSlot>
      </TermsContext>
    </SourcesContext>
  )
}

export function PostPage({
  post,
  newer,
  older,
  related,
  series,
  tags,
  terms,
}: {
  post: Post
  newer?: PostLink
  older?: PostLink
  related: readonly PostSummary[]
  series?: { title: string; posts: readonly PostLink[] }
  /** The post's tags that have a page. */
  tags: readonly Tag[]
  terms: Terms
}) {
  const { t } = useTranslation("blog")
  const lang = useLocale()
  const ctaBefore = inlineCtaHeading(post)
  const hasToc = post.headings.length > 1
  const url = absUrl(localePath(lang, postPath(post.slug)))
  const hydrated = useHydrated()
  useLightPrint()
  useReadingPosition(`${post.lang}/${post.slug}`)
  useEffect(() => {
    rememberAudience(post.audience)
  }, [post.audience])

  return (
    <div className="dashed-t relative">
      {/* the only page that toasts, so the rest of the site skips sonner */}
      <Toaster />
      <ReadProgress />
      <BackToTop label={t("post.backToTop")} />
      <Container className="lg:grid lg:grid-cols-[minmax(0,1fr)_16rem] print:block">
        <PostHeader
          post={post}
          tags={tags}
          actions={
            <>
              {hydrated && (
                <Suspense>
                  <ListenButton
                    key={post.slug}
                    lang={post.lang}
                    title={post.title}
                  />
                </Suspense>
              )}
              <SaveButton slug={post.slug} />
            </>
          }
        />
        {hasToc && (
          // no box of its own below lg, so the contents bar stays sticky the length of the post
          <div className="dashed-s contents lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:block lg:ps-8 print:hidden">
            <PostToc headings={post.headings} />
          </div>
        )}
        <div className="flex min-w-0 flex-col gap-10 pt-8 pb-10 sm:gap-12 sm:pt-10 sm:pb-14 lg:col-start-1 lg:pe-12 lg:pt-0">
          {series && <PostSeries series={series} current={post.slug} />}
          <article
            id={POST_BODY_ID}
            className="flex flex-col gap-5 text-base text-foreground/85 *:max-w-prose **:data-listening:rounded-sm **:data-listening:bg-muted **:data-listening:ring-4 **:data-listening:ring-muted *:data-wide:max-w-none lg:text-lg/8 print:text-foreground"
          >
            <PostBody post={post} terms={terms} before={ctaBefore} />
          </article>
          {hydrated && (
            <Suspense>
              <QuoteShare url={url} title={post.title} />
            </Suspense>
          )}
          <div className="flex max-w-prose flex-col gap-10 sm:gap-12">
            <PostNote>{t("post.note.body")}</PostNote>
            <PostSources sources={post.sources} />
          </div>
          <footer className="flex max-w-prose flex-col gap-6 border-t pt-8 print:hidden">
            <PostShare url={url} title={post.title} />
          </footer>
          <PostNeighbours older={older} newer={newer} />
        </div>
      </Container>
      <RelatedPosts title={t("post.related")} posts={related} />
      {!ctaBefore && (
        <div className="print:hidden">
          <PostCta audience={post.audience} />
        </div>
      )}
    </div>
  )
}
