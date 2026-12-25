import { readFileSync } from "node:fs"
import { join } from "node:path"
import { DEFAULT_LOCALE, localePath } from "@workspace/i18n"

import {
  glossaryPath,
  postPath,
  termPath,
  topicPath,
} from "../app/lib/blog/paths.ts"
import { COMPANY } from "../app/lib/company.ts"
import type { PageId } from "../app/lib/pages.ts"

// "Optional" is the llms.txt name for links a reader with little context can skip
type Section =
  "Employers" | "Professionals" | "Company" | "Blogs" | "Glossary" | "Optional"

// typed over every page, so a new page has to be placed or left out on purpose
const LLMS_SECTIONS: Record<PageId, Section | null> = {
  home: null,
  pricing: "Employers",
  employerGuide: "Employers",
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

interface PlanFact {
  name: string
  base_price: string
  credits_included: number
}

const rupees = (amount: number) =>
  `₹${amount.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`

const stripTags = (text: string) => text.replace(/<[^>]+>/g, "")

/** Prices from the snapshot the pages render, then the English FAQ answers, one line each. */
export function keyFacts(
  prices: { plans: readonly PlanFact[]; costPerCredit: number },
  faqs: readonly { q: string; a: string }[]
): string[] {
  const plans = prices.plans
    .map((plan) => {
      const price = rupees(Number(plan.base_price))
      return plan.credits_included
        ? `${plan.name} ${price} for ${plan.credits_included} credits`
        : `${plan.name} ${price}`
    })
    .join("; ")
  return [
    `Plans, one-time payments in INR before GST: ${plans}. Extra credits cost ${rupees(prices.costPerCredit)} each.`,
    ...faqs.map((faq) => `**${stripTags(faq.q)}** ${stripTags(faq.a)}`),
  ]
}

export const readJson = (root: string, file: string): unknown =>
  JSON.parse(readFileSync(join(root, file), "utf8"))

/** The name, home's description as the summary, and key facts from the price snapshot (already parsed by the loaders) and the English FAQs. */
export function readIntro(root: string) {
  const snapshot = readJson(root, "app/lib/price-snapshot.json") as {
    plans: { data: { results: PlanFact[] } }
    creditPrice: { data: { cost_per_token: number } }
  }
  const catalog = (ns: string) =>
    readJson(root, `app/locales/en/${ns}.json`) as {
      meta: { description: string }
      faq: { items: { q: string; a: string }[] }
    }
  const home = catalog("home")
  const asked = new Set(home.faq.items.map((item) => item.q))
  return {
    name: "LetsHyre",
    summary: home.meta.description,
    facts: [
      `LetsHyre is run by ${COMPANY.legalName}, founded in ${COMPANY.founded} and based in ${COMPANY.city}, ${COMPANY.region}, India. ${COMPANY.founder.name} is ${COMPANY.founder.jobTitle}.`,
      ...keyFacts(
        {
          plans: snapshot.plans.data.results,
          costPerCredit: snapshot.creditPrice.data.cost_per_token,
        },
        [
          ...home.faq.items,
          ...catalog("pricing").faq.items.filter((item) => !asked.has(item.q)),
        ]
      ),
    ],
  }
}

/** llms.txt (llmstxt.org): key facts, then the English pages, blog topics, posts and glossary, grouped. */
export function renderLlms(
  site: string,
  {
    name,
    summary,
    facts = [],
  }: { name: string; summary: string; facts?: readonly string[] },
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

Pages are in English at ${site}/en.
${facts.length ? `\n${facts.map((fact) => `- ${fact}`).join("\n")}\n` : ""}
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
