export const INVITE_HREF = "{{invite_link}}"

export const isLinkAddress = (value: string) => {
  try {
    const url = new URL(value)
    if (url.protocol === "mailto:") return url.pathname.includes("@")
    return url.protocol === "https:" || url.protocol === "http:"
  } catch {
    return false
  }
}

export const allowedHref = (url: string) =>
  url === INVITE_HREF || /^(https?:\/\/|mailto:)/i.test(url)
