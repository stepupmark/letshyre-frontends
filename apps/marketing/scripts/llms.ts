import { DEFAULT_LOCALE, localePath } from "@workspace/i18n"

import {
  glossaryPath,
  postPath,
  termPath,
  topicPath,
} from "../app/lib/blog/paths.ts"
import type { PageId } from "../app/lib/pages.ts"

// "Optional" is the llms.txt name for links a reader with little context can skip
type Section =
  "Employers" | "Professionals" | "Company" | "Blogs" | "Glossary" | "Optional"

// typed over every page, so a new page has to be placed or left out on purpose
const LLMS_SECTIONS: Record<PageId, Section | null> = {
  home: null,
  employers: "Employers",
  pricing: "Employers",
  employerGuide: "Employers",
  candidates: "Professionals",
  candidateGuide: "Professionals",
  interview: "Professionals",
  download: "Professionals",
  about: "Company",
  contact: "Company",
  blog: "Blogs",
  terms: "Optional",
  privacy: "Optional",
  refund: "Optional",
}

const ORDER: Section[] = [
  "Employers",
  "Professionals",
  "Company",
  "Blogs",
  "Glossary",
  "Optional",
]

export interface Link {
  path: string
  title: string
  description: string
}

export interface LlmsPage extends Link {
  id: PageId
}

const TITLE_SUFFIX = / \| letshyre\.ai$/

/** llms.txt (llmstxt.org): the English pages, blog topics, posts and glossary, grouped, with what each one answers. */
export function renderLlms(
  site: string,
  { name, summary }: { name: string; summary: string },
  pages: LlmsPage[],
  blog: { topics?: Link[]; posts?: Link[]; glossary?: Link[] } = {}
): string {
  const line = (page: Link) =>
    `- [${page.title.replace(TITLE_SUFFIX, "")}](${site}${localePath(DEFAULT_LOCALE, page.path)}): ${page.description}`

  const sections = ORDER.flatMap((section) => {
    const links: Link[] = [
      ...pages.filter((page) => LLMS_SECTIONS[page.id] === section),
      ...(section === "Blogs"
        ? [...(blog.topics ?? []), ...(blog.posts ?? [])]
        : []),
      ...(section === "Glossary" ? (blog.glossary ?? []) : []),
    ]
    return links.length
      ? [`## ${section}\n\n${links.map(line).join("\n")}`]
      : []
  })

  return `# ${name}

> ${summary}

Pages are in English at ${site}/en; translated pages list their languages with hreflang.

${sections.join("\n\n")}
`
}

export interface BlogCopy {
  topics: Record<string, string>
  topicPage: { description: Record<string, string> }
  glossary: { title: string; description: string }
}

/** The English topic hubs, posts and glossary, titled from the blog catalog. */
export function englishBlog(
  copy: BlogCopy,
  posts: readonly {
    lang: string
    slug: string
    topic: string
    title: string
    description: string
  }[],
  terms: readonly { id: string; lang: string; term: string; short: string }[]
) {
  const english = posts.filter((post) => post.lang === "en")
  const glossary = terms.filter((term) => term.lang === "en")
  return {
    topics: [...new Set(english.map((post) => post.topic))].map((topic) => ({
      path: topicPath(topic),
      title: copy.topics[topic] ?? topic,
      description: copy.topicPage.description[topic] ?? "",
    })),
    posts: english.map(({ slug, title, description }) => ({
      path: postPath(slug),
      title,
      description,
    })),
    glossary: glossary.length
      ? [
          { path: glossaryPath, ...copy.glossary },
          ...glossary.map((term) => ({
            path: termPath(term.id),
            title: term.term,
            description: term.short,
          })),
        ]
      : [],
  }
}
