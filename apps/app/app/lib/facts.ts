import { dirFor, toLocale } from "@workspace/i18n"

/** "Pune · 3 Dec" from the parts that are set. */
export function joinFacts(locale: string, parts: readonly unknown[]) {
  const shown = parts.filter(
    (part): part is string => typeof part === "string" && part !== ""
  )
  // isolated, or an English place and a date swap sides inside Arabic and Urdu
  const rtl = dirFor(toLocale(locale)) === "rtl"
  return (rtl ? shown.map((part) => `\u2068${part}\u2069`) : shown).join(" · ")
}
