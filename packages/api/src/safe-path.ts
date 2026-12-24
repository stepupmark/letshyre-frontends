const SELF = "https://self.invalid"

/** A path on this site as a browser would resolve it, or null. */
export function safePath(value: unknown): string | null {
  if (typeof value !== "string" || !value.startsWith("/")) return null
  try {
    const url = new URL(value, SELF)
    // "/.//x.com" resolves to "//x.com", which is another site once followed
    return url.origin === SELF && !url.pathname.startsWith("//")
      ? url.pathname + url.search + url.hash
      : null
  } catch {
    return null
  }
}
