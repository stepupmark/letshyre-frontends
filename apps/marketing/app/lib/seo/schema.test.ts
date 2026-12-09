import { describe, expect, it } from "vitest"

import { faqSchema } from "./schema"

describe("faqSchema", () => {
  it("takes a list or a keyed object, as i18next returns them, without the markup", () => {
    const item = { q: "Is it <b>free</b>?", a: "Yes, <i>10</i> credits." }
    for (const items of [[item], { first: item }]) {
      expect(faqSchema(items).mainEntity).toEqual([
        {
          "@type": "Question",
          name: "Is it free?",
          acceptedAnswer: { "@type": "Answer", text: "Yes, 10 credits." },
        },
      ])
    }
  })

  it("fails the build on a missing or malformed list", () => {
    expect(() => faqSchema("faq.items")).toThrow()
    expect(() => faqSchema([{ q: "No answer" }])).toThrow()
  })
})
