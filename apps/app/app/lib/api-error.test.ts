import { HttpError } from "@workspace/api"
import { I18nProvider } from "@workspace/i18n/react"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { ErrorText } from "@/components/error-text"
import en from "@/locales/en/common.json"
import hi from "@/locales/hi/common.json"

import { useApiError, useServerMessage } from "./api-error"

type Lang = "en" | "hi"

const messages = { en: { common: en }, hi: { common: hi } }

function callHook<T>(lang: Lang, useHook: () => T): T {
  const seen: T[] = []
  const Probe = () => {
    seen.push(useHook())
    return null
  }
  renderToStaticMarkup(
    createElement(I18nProvider, {
      lang,
      messages,
      children: createElement(Probe),
    })
  )
  const [value] = seen
  if (value === undefined) throw new Error("the hook never ran")
  return value
}

const say = (lang: Lang, message: string | null, code?: string) =>
  callHook(lang, useServerMessage)(message, "Fallback", code)
const read = (lang: Lang, status: number, body: unknown) =>
  callHook(lang, useApiError)(new HttpError(status, body))

describe("a server message", () => {
  it("is shown as sent in English", () => {
    expect(say("en", " This coupon has expired. ")).toBe(
      "This coupon has expired."
    )
  })

  it.each([
    ["This field may not be blank.", hi.validation.required],
    ["An account with this email already exists.", hi.validation.unique],
    ["Enter a valid email address.", hi.validation.email],
    ["Enter a valid URL.", hi.validation.url],
    [
      "File extension “exe” is not allowed. Allowed extensions are: pdf.",
      hi.validation.fileType,
    ],
    ["Image file too large ( > 5 MB )", hi.upload.failedTooLarge],
    ["Expired coupon", hi.validation.expired],
    ["Daily invitation limit reached.", hi.validation.limit],
    [
      "Ensure this field has no more than 100 characters.",
      hi.validation.tooLong.replace("{{max}}", "100"),
    ],
    [
      "Ensure this field has at least 8 characters.",
      hi.validation.tooShort.replace("{{min}}", "8"),
    ],
  ])("is translated when its reason is known: %s", (message, expected) => {
    expect(say("hi", message)).toBe(expected)
  })

  it.each([
    "Invalid or expired coupon.",
    "This coupon has not expired but is not for this plan.",
    "This domain is blocked.",
  ])("keeps its English text when the reason isn't certain: %s", (message) => {
    expect(say("hi", message)).toBe(`Fallback\n${message}`)
  })

  it("falls back when there is none", () => {
    expect(say("hi", null)).toBe("Fallback")
    expect(say("en", " ")).toBe("Fallback")
  })
})

describe("an API error", () => {
  it("trusts the code only when one field failed", () => {
    const one = read("hi", 400, {
      code: "unique",
      errors: { email: ["Taken"] },
    })
    expect(one.fields.email).toBe(hi.validation.unique)
    const two = read("hi", 400, {
      code: "unique",
      errors: { email: ["Taken"], full_name: ["Odd name"] },
    })
    expect(two.fields.full_name).toBe(`${hi.validation.invalid}\nOdd name`)
  })

  it("keeps a server fault's wording off translated pages", () => {
    const body = { message: "Internal server error" }
    expect(read("hi", 500, body).detail("Fallback")).toBe("Fallback")
    expect(read("hi", 400, body).detail("Fallback")).toBe(
      "Fallback\nInternal server error"
    )
  })
})

it("marks the server's own text as English", () => {
  const html = renderToStaticMarkup(
    createElement(ErrorText, null, "सहेजा नहीं गया\nThis domain is blocked.")
  )
  expect(html).toContain(
    '<bdi lang="en" dir="ltr">This domain is blocked.</bdi>'
  )
  expect(html.match(/lang=/g)).toHaveLength(1)
})
