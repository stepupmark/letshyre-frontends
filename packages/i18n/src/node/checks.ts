import type { Locale } from "../config.ts"
import type { Catalog } from "../create-i18n.ts"

export type IssueKind =
  | "missing"
  | "placeholders"
  | "plural"
  | "extra"
  | "blank"
  | "markup"
  | "invalid"

export interface Issue {
  locale: Locale
  ns: string
  key: string
  kind: IssueKind
}

export const BLOCKING: ReadonlySet<IssueKind> = new Set([
  "blank",
  "markup",
  "invalid",
  "missing",
  "placeholders",
  "plural",
])

const PLURAL_SUFFIX = /_(zero|one|two|few|many|other)$/
const TOKEN = /\{\{\s*([\w.]+)\s*\}\}|<\/?[\w-]+\s*\/?>|\$t\([^)]+\)/g

export function flatten(
  catalog: Catalog,
  invalid?: (key: string) => void,
  source: Catalog = catalog
) {
  const out = new Map<string, string>()
  function visit(value: unknown, path: string, expected: unknown) {
    if (typeof value === "string" && path) out.set(path, value)
    else if (typeof value === "number" && path && value === expected) return
    else if (
      value &&
      typeof value === "object" &&
      (path || !Array.isArray(value))
    ) {
      if (
        Array.isArray(value) !== Array.isArray(expected) &&
        expected !== undefined
      )
        invalid?.(path)
      for (const [key, child] of Object.entries(value))
        visit(
          child,
          path ? path + "." + key : key,
          (expected as Record<string, unknown> | undefined)?.[key]
        )
    } else invalid?.(path || "<root>")
  }
  visit(catalog, "", source)
  return out
}

function tokens(text: string): string[] | null {
  const stack: string[] = []
  const found: string[] = []
  for (const [token, name] of text.matchAll(TOKEN)) {
    if (token.startsWith("</")) {
      if (stack.pop() !== token.slice(2, -1).trim()) return null
    } else if (token.startsWith("<") && !token.endsWith("/>")) {
      stack.push(token.slice(1, -1).trim())
    }
    found.push(name ? "{{" + name + "}}" : token)
  }
  const rest = text.replace(TOKEN, "")
  // The invitation editor shows a literal {{ keyboard shortcut.
  found.push(...(rest.match(/\{\{(?![\w.])/g) ?? []))
  if (stack.length || /\{\{[\w.]|\}\}|\$t\(|<\/?[\w-]+(?=\s|>|$)/.test(rest))
    return null
  return found.sort()
}

export function pluralCategories(locale: Locale): string[] {
  return new Intl.PluralRules(locale).resolvedOptions().pluralCategories
}

const sameTokens = (a: string[], b: string[]) =>
  a.length === b.length && a.every((v, i) => v === b[i])

/** Compares one namespace of a locale against English. */
export function checkCatalog(
  locale: Locale,
  ns: string,
  english: Catalog,
  target: Catalog = {}
): Issue[] {
  const issues: Issue[] = []
  const issue = (key: string, kind: IssueKind) =>
    issues.push({ locale, ns, key, kind })
  const en = flatten(english)
  const tr = flatten(target, (key) => issue(key, "invalid"), english)
  const parsed = new Map<string, string[]>()
  for (const [key, text] of tr) {
    if (!text.trim()) issue(key, "blank")
    const parts = tokens(text)
    if (!parts) issue(key, "markup")
    else parsed.set(key, parts)
  }

  const plurals = new Set<string>()
  for (const [key, value] of en) {
    const base = key.replace(PLURAL_SUFFIX, "")
    if (base !== key) {
      plurals.add(base)
      continue
    }
    const translated = parsed.get(key)
    if (!tr.has(key)) issue(key, "missing")
    else if (translated && !sameTokens(tokens(value) ?? [], translated))
      issue(key, "placeholders")
  }

  const required = pluralCategories(locale)
  for (const base of plurals) {
    const other = en.get(base + "_other")
    if (other === undefined) {
      issue(base, "plural")
      continue
    }
    const forms = required.map((cat) => base + "_" + cat)
    if (forms.every((key) => !tr.has(key))) {
      issue(base, "missing")
      continue
    }
    if (forms.some((key) => !tr.has(key))) issue(base, "plural")
    const zero = base + "_zero"
    if (tr.has(zero) && !forms.includes(zero)) forms.push(zero)
    const expected = tokens(other) ?? []
    // A singular may spell out the count.
    const withoutCount = expected.filter((p) => p !== "{{count}}")
    if (
      forms.some((key) => {
        const got = parsed.get(key)
        return (
          got && !sameTokens(expected, got) && !sameTokens(withoutCount, got)
        )
      })
    )
      issue(base, "placeholders")
  }

  for (const key of tr.keys()) {
    const base = key.replace(PLURAL_SUFFIX, "")
    if (base !== key && plurals.has(base)) {
      const category = key.slice(base.length + 1)
      if (category !== "zero" && !required.includes(category))
        issue(key, "plural")
    } else if (!en.has(key)) issue(key, "extra")
  }

  return issues
}

/**
 * Keys that never appear quoted in the sources. A quoted parent path counts as a use,
 * which covers `returnObjects` lists and keys built from a prefix.
 */
export function findUnusedKeys(
  catalogs: ReadonlyMap<string, Catalog>,
  sources: readonly string[]
): string[] {
  const quoted = new Set<string>()
  for (const source of sources) {
    for (const m of source.matchAll(/["'`]([\w.:-]+)/g)) quoted.add(m[1] ?? "")
  }

  const unused: string[] = []
  for (const [ns, catalog] of catalogs) {
    for (const key of flatten(catalog).keys()) {
      const parts = key.replace(PLURAL_SUFFIX, "").split(".")
      const used = parts.some((_, i) => {
        const path = parts.slice(0, i + 1).join(".")
        return quoted.has(path) || quoted.has(`${ns}:${path}`)
      })
      if (!used) unused.push(`${ns}:${key}`)
    }
  }
  return unused
}
