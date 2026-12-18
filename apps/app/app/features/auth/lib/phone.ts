import { asciiDigits } from "@/lib/forms"

// Indian mobiles are ten digits starting with 6 to 9
export const MOBILE = /^[6-9]\d{9}$/

/** "+91 98765 43210" or "098765 43210" → "9876543210". */
export const toLocalMobile = (text: string) =>
  asciiDigits(text)
    .replace(/\D/g, "")
    .replace(/^(91|0)(?=\d{10}$)/, "")
    .slice(0, 10)
