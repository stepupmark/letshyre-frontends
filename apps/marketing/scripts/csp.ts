import { pagePolicy as policy } from "../../../tooling/csp.ts"

// on every page: a reader who clicks through to a post keeps the policy of the page they landed on
const YOUTUBE = "https://www.youtube-nocookie.com"

export const pagePolicy = (html: string, apiOrigin: string) =>
  policy(html, { connect: [apiOrigin], frame: [YOUTUBE] })
