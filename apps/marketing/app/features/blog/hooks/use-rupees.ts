import { numberFormat } from "@workspace/i18n"
import { useLocale } from "@workspace/i18n/react"

/** Whole rupees, grouped in lakhs and crores the way Indian pay is read. */
export function useRupees() {
  const lang = useLocale()
  const rupees = numberFormat(lang, {
    style: "currency",
    currency: "INR",
    currencyDisplay: "narrowSymbol",
    maximumFractionDigits: 0,
  })
  return (value: number) => rupees.format(value)
}
