import { existsSync, readFileSync } from "node:fs"
import { join, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { chromium } from "@playwright/test"

import { AUTHORS } from "../app/lib/blog/authors.ts"
import { parsePost } from "../app/lib/blog/post.ts"
import { BLOG_DIR } from "../app/lib/readiness.ts"
import blog from "../app/locales/en/blog.json" with { type: "json" }

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)))
// the size buildMeta announces for every share image
const SIZE = { width: 1200, height: 630 }

export const shareImageOf = (slug: string) =>
  join(ROOT, BLOG_DIR, slug, "og.jpg")

const dataUrl = (file: string, type: string) =>
  `data:${type};base64,${readFileSync(file).toString("base64")}`

const escape = (text: string) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;")

const FONT = join(
  ROOT,
  "node_modules/@fontsource-variable/schibsted-grotesk/files/schibsted-grotesk-latin-wght-normal.woff2"
)
const MARK = join(ROOT, "../../packages/blocks/src/assets/mark.png")

// the colours are the light theme's tokens
const STYLE = `
  @font-face {
    font-family: Schibsted;
    font-weight: 400 900;
    src: url(${dataUrl(FONT, "font/woff2")});
  }
  * { box-sizing: border-box; margin: 0; }
  body {
    display: flex; align-items: center; gap: 56px;
    height: ${SIZE.height}px; padding: 0 56px;
    font-family: Schibsted; color: oklch(0.145 0 0); background: white;
  }
  main { flex: 1; }
  .topic { font-size: 14px; font-weight: 600; color: #1d5ce0; }
  .topic i { margin: 0 8px; font-style: normal; color: oklch(0.556 0 0); }
  h1 {
    margin: 20px 0; font-size: 48px; line-height: 1.05; font-weight: 600;
    letter-spacing: -0.025em; text-wrap: balance;
  }
  .about { font-size: 20px; line-height: 32px; color: oklch(0.556 0 0); }
  footer {
    display: flex; align-items: center; gap: 12px; margin-top: 32px;
    padding-top: 24px; border-top: 1px solid oklch(0.922 0 0);
    font-size: 14px; line-height: 22px;
  }
  footer img { width: 40px; height: 40px; border: 1px solid oklch(0.922 0 0); border-radius: 50%; }
  footer b { font-weight: 500; }
  footer p { color: oklch(0.556 0 0); }
  .cover { width: 416px; background: color-mix(in oklab, #266fff 10%, white); border: 1px solid oklch(0.922 0 0); border-radius: 18px; }
`

function cardOf(slug: string): string {
  const dir = join(ROOT, BLOG_DIR, slug)
  const file = join(dir, "en.mdx")
  const post = parsePost(file, readFileSync(file, "utf8"))
  const author = post.author ? AUTHORS[post.author] : undefined
  const photo = author?.photo
  const avatar = photo
    ? dataUrl(join(ROOT, "public", photo), "image/jpeg")
    : dataUrl(MARK, "image/png")
  const date = new Intl.DateTimeFormat("en-IN", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(post.publishedAt))
  const cover = join(dir, "cover.svg")

  return `<!doctype html><style>${STYLE}</style>
    <main>
      <p class="topic">Blog<i>/</i>${escape(blog.topics[post.topic])}</p>
      <h1>${escape(post.title)}</h1>
      <p class="about">${escape(post.description)}</p>
      <footer>
        <img src="${avatar}" />
        <div>
          <b>${author ? escape(`By ${author.name}, ${author.jobTitle}`) : blog.post.byTeam}</b>
          <p>Published ${date} · ${post.minutes} min read</p>
        </div>
      </footer>
    </main>
    ${existsSync(cover) ? `<img class="cover" src="${dataUrl(cover, "image/svg+xml")}" />` : ""}`
}

export async function drawShareImages(slugs: readonly string[]) {
  const browser = await chromium.launch()
  const page = await browser.newPage({ viewport: SIZE })
  for (const slug of slugs) {
    await page.setContent(cardOf(slug))
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({
      path: shareImageOf(slug),
      type: "jpeg",
      quality: 85,
    })
    console.log(`share image: ${slug}/og.jpg`)
  }
  await browser.close()
}
