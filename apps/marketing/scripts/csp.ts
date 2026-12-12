import { pagePolicy as policy } from "../../../tooling/csp.ts"

const YOUTUBE = "https://www.youtube-nocookie.com"

export const pagePolicy = (html: string, apiOrigin: string) =>
  policy(html, {
    connect: [apiOrigin],
    // only posts with a <VideoEmbed> may frame the player
    ...(html.includes("data-video-embed") && { frame: [YOUTUBE] }),
  })
