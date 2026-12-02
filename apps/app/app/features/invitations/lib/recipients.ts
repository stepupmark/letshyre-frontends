export interface Recipient {
  email: string
  name: string
}

export const RECIPIENT_LIMIT = 100

const EMAIL = /^[^\s@<>,;"']+@[^\s@<>,;"']+\.[^\s@<>,;"']{2,}$/
const EMAIL_IN_TEXT =
  /[^\s@<>,;:"'()[\]]+@(?:[^\s@<>,;:"'()[\].]+\.)+[^\s@<>,;:"'()[\].]{2,}/g
const ANGLED = /^\s*"?([^"<]*?)"?\s*<([^>]+)>\s*$/

const EMAIL_HEADER = /^e-?mail/i
const NAME_HEADER = /^(full[\s_-]*)?name$/i
const FIRST_HEADER = /^(first|given)[\s_-]*name$/i
const LAST_HEADER = /^(last|family|sur)[\s_-]*name$|^surname$/i

const isEmail = (value: string) => EMAIL.test(value.trim())
const emailsIn = (text: string) => text.match(EMAIL_IN_TEXT) ?? []

/** "jane.doe-smith@x.com" → "Jane Doe Smith", for rows that came without a name. */
const nameFromEmail = (email: string) =>
  (email.split("@")[0] ?? "")
    .split(/[._+-]+/)
    .filter((part) => part && !/^\d+$/.test(part))
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(" ")

function fromRow(row: string): { found: Recipient[]; invalid: string[] } {
  const angled = ANGLED.exec(row)
  if (angled) {
    const email = (angled[2] ?? "").trim()
    const name = (angled[1] ?? "").trim()
    return isEmail(email)
      ? { found: [{ email, name: name || nameFromEmail(email) }], invalid: [] }
      : { found: [], invalid: [row.trim()] }
  }
  const cells = row
    .split(/[,;\t]/)
    .map((cell) =>
      cell
        .trim()
        .replace(/^"(.*)"$/, "$1")
        .trim()
    )
    .filter(Boolean)
  const emails = cells.filter(isEmail)
  const words = cells.filter((cell) => !isEmail(cell))
  if (emails.length === 0) {
    const loose = emailsIn(row)
    if (loose.length > 0)
      return {
        found: loose.map((email) => ({ email, name: nameFromEmail(email) })),
        invalid: [],
      }
    // a CSV header like "name,email" isn't a mistake worth reporting
    const header = words.some((word) => EMAIL_HEADER.test(word))
    return { found: [], invalid: header ? [] : [row.trim()] }
  }
  if (emails.length > 1)
    return {
      found: emails.map((email) => ({ email, name: nameFromEmail(email) })),
      invalid: words,
    }
  const email = emails[0] ?? ""
  return {
    found: [{ email, name: words.join(" ") || nameFromEmail(email) }],
    invalid: [],
  }
}

function splitCells(row: string, delimiter: string) {
  const cells: string[] = []
  let cell = ""
  let quoted = false
  for (let i = 0; i < row.length; i++) {
    const char = row.charAt(i)
    if (quoted) {
      if (char !== '"') cell += char
      else if (row[i + 1] === '"') {
        cell += '"'
        i++
      } else quoted = false
    } else if (char === '"' && !cell.trim()) quoted = true
    else if (char === delimiter) {
      cells.push(cell.trim())
      cell = ""
    } else cell += char
  }
  cells.push(cell.trim())
  return cells
}

interface Columns {
  delimiter: string
  email: number
  name: number
  first: number
  last: number
}

/** Columns named in a header row like "Name,Email" or "First name;Last name;E-mail". */
function columnsOf(header: string): Columns | null {
  if (emailsIn(header).length > 0) return null
  const delimiter = ["\t", ";", ","].find((d) => header.includes(d)) ?? ","
  const cells = splitCells(header, delimiter)
  const email = cells.findIndex((cell) => EMAIL_HEADER.test(cell))
  if (email < 0) return null
  return {
    delimiter,
    email,
    name: cells.findIndex((cell) => NAME_HEADER.test(cell)),
    first: cells.findIndex((cell) => FIRST_HEADER.test(cell)),
    last: cells.findIndex((cell) => LAST_HEADER.test(cell)),
  }
}

/** A row read by its header's columns, or null when it doesn't fit them. */
function fromColumns(row: string, columns: Columns): Recipient[] | null {
  const cells = splitCells(row, columns.delimiter)
  const emails = emailsIn(cells[columns.email] ?? "")
  const elsewhere = cells.some(
    (cell, i) => i !== columns.email && emailsIn(cell).length > 0
  )
  if (emails.length === 0 || elsewhere) return null
  const cell = (i: number) => (i < 0 ? "" : (cells[i] ?? ""))
  const name =
    cell(columns.name) ||
    [cell(columns.first), cell(columns.last)].filter(Boolean).join(" ")
  return emails.map((email) => ({
    email,
    name: (emails.length === 1 && name) || nameFromEmail(email),
  }))
}

/** Reads pasted lists, CSV, TSV and sheet text: by its header's columns when it has one, else one person per line. */
export function parseRecipients(input: string) {
  const found: Recipient[] = []
  const invalid: string[] = []
  const rows = input.split(/\r?\n/).filter((row) => row.trim())
  const columns = rows[0] === undefined ? null : columnsOf(rows[0])
  for (const row of columns ? rows.slice(1) : rows) {
    const byColumns = columns && fromColumns(row, columns)
    const result = byColumns ? { found: byColumns, invalid: [] } : fromRow(row)
    found.push(...result.found)
    invalid.push(...result.invalid)
  }
  return { found, invalid }
}

/** Adds new people after the current ones up to the limit; the same address twice is kept once, and whoever doesn't fit is returned. */
export function addRecipients(
  current: readonly Recipient[],
  incoming: readonly Recipient[],
  limit = RECIPIENT_LIMIT
) {
  const seen = new Set(current.map((r) => r.email.toLowerCase()))
  const fresh: Recipient[] = []
  let duplicates = 0
  for (const recipient of incoming) {
    const key = recipient.email.toLowerCase()
    if (seen.has(key)) {
      duplicates++
      continue
    }
    seen.add(key)
    fresh.push(recipient)
  }
  const room = Math.max(0, limit - current.length)
  return {
    list: [...current, ...fresh.slice(0, room)],
    added: Math.min(fresh.length, room),
    duplicates,
    overflow: fresh.slice(room),
  }
}

/** How a recipient is written back into the box, so it reads in again unchanged. */
export const recipientLine = ({ name, email }: Recipient) =>
  name ? `${name} <${email}>` : email

/** Addresses the API didn't queue, matched without regard to case. */
export const notQueued = (
  sent: readonly Recipient[],
  queued: readonly string[]
) => {
  const ok = new Set(queued.map((email) => email.toLowerCase()))
  return sent.filter((recipient) => !ok.has(recipient.email.toLowerCase()))
}
