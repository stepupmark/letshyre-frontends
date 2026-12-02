const DOMAINS = [
  "gmail.com",
  "yahoo.com",
  "yahoo.co.in",
  "outlook.com",
  "hotmail.com",
  "icloud.com",
  "rediffmail.com",
]

// real providers one or two letters away from the ones above
const ALSO_REAL = ["mail.com", "ymail.com", "gmx.com", "live.com", "me.com"]

function distance(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const next = [i]
    for (let j = 1; j <= b.length; j++)
      next[j] = Math.min(
        (row[j] ?? 0) + 1,
        (next[j - 1] ?? 0) + 1,
        (row[j - 1] ?? 0) + (a[i - 1] === b[j - 1] ? 0 : 1)
      )
    row = next
  }
  return row[b.length] ?? 0
}

/** "anna@gmial.com" → "anna@gmail.com"; null when the domain looks right. */
export function suggestEmail(email: string): string | null {
  const at = email.lastIndexOf("@")
  if (at < 1) return null
  const domain = email.slice(at + 1).toLowerCase()
  if (!domain || DOMAINS.includes(domain) || ALSO_REAL.includes(domain))
    return null
  const match = DOMAINS.find((known) => distance(domain, known) <= 2)
  return match ? `${email.slice(0, at)}@${match}` : null
}
