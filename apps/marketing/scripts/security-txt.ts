import { mkdirSync, writeFileSync } from "node:fs"
import { join } from "node:path"

export function writeSecurityTxt(client: string, site: string) {
  // RFC 9116 wants an expiry under a year away; whole months keep nightly builds identical
  const now = new Date()
  const expires = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 7)
  )
  mkdirSync(join(client, ".well-known"), { recursive: true })
  writeFileSync(
    join(client, ".well-known/security.txt"),
    `Contact: mailto:support@letshyre.ai
Expires: ${expires.toISOString()}
Preferred-Languages: en
Canonical: ${site}/.well-known/security.txt
`
  )
}
