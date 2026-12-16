import { localePath } from "@workspace/i18n"
import type { MetaArgs, MetaDescriptor } from "react-router"

import { AUTHORS } from "../blog/authors"
import { postPath, topicPath } from "../blog/paths"
import type { postData } from "../page-data.server"
import { PAGES } from "../pages"
import { buildMeta, feedLink } from "./meta"
import { loaderDataOf, metaContext } from "./page-meta"
import { postFaqSchema } from "./blog-schema"
import { blogPostingSchema, breadcrumbSchema, webPageSchema } from "./schema"
import { absUrl, SITE } from "./site"

export function postMeta({ matches, params }: MetaArgs): MetaDescriptor[] {
  const data = loaderDataOf<typeof postData>({ matches })
  if (!data) return []

  const { lang, t } = metaContext({ matches, params })
  const { post, locales, ogImage } = data
  const path = postPath(post.slug)
  // a post with a publishing time keeps it, in UTC, so engines don't guess the zone
  const published = post.publishedTime
    ? `${post.publishedAt}T${post.publishedTime}:00Z`
    : post.publishedAt
  const modified = post.updatedAt ?? published
  const url = absUrl(localePath(lang, path))

  return [
    ...buildMeta({
      lang,
      path,
      title: `${post.metaTitle ?? post.title} | ${SITE.domain}`,
      description: post.description,
      locales,
      image: ogImage,
      article: { published, modified },
      jsonLd: [
        breadcrumbSchema(lang, t("seo:homeCrumb"), [
          { name: t("blog:meta.crumb"), path: PAGES.blog.path },
          { name: t(`blog:topics.${post.topic}`), path: topicPath(post.topic) },
          { name: post.title, path },
        ]),
        webPageSchema({
          lang,
          path,
          name: post.title,
          description: post.description,
          dateModified: modified,
          reviewedBy: post.reviewedBy ? AUTHORS[post.reviewedBy] : undefined,
          image: ogImage,
          breadcrumb: { "@id": `${url}#breadcrumb` },
        }),
        blogPostingSchema({
          lang,
          path,
          headline: post.title,
          description: post.description,
          datePublished: published,
          dateModified: modified,
          image: ogImage,
          author: post.author ? AUTHORS[post.author] : undefined,
        }),
        ...(post.faq.length ? [postFaqSchema(post.faq)] : []),
      ],
    }),
    feedLink(lang, t("blog:meta.name")),
  ]
}
