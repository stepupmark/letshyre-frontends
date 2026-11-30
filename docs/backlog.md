# Backlog

Open work that outlived the plan it came from. When a plan in `docs/plans/` is finished, delete it
and move anything still open here. Delete an item once it ships.

## Blog

- **Named authors.** `AUTHORS` in `apps/marketing/app/lib/blog/authors.ts` is empty. Fill it with
  each writer's name, job title, profile link and optional photo; `PostHeader` and the article
  schema already use them. Needs the people's details.
- **Real stories with consent.** Keep a list of hiring managers and candidates who agreed to be
  quoted, use `<Quote>` for their words, and record their permission in the PR. Where an aggregate
  from our own data is safe to share, prefer it to another survey, with a source line.
- **Read-aloud on real voices.** Check the listen button on Chrome desktop with a Google voice at
  0.75×, and on Android. A proposal for a better voice is in
  [plans/blog-voice.md](plans/blog-voice.md).
- **Blog copy in 19 locales.** Still an open question in
  [ADR 0021](adr/0021-marketing-blog.md), not decided.
- **Translation command.** When the first translation is planned, add
  `blog:new --translate <slug> --lang <lang>`, which copies `en.mdx` to `<lang>.mdx` as a draft
  with the same components, imports and `publishedAt`. Don't build it before someone will translate.
