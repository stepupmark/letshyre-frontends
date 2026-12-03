import { describe, expect, test } from "vitest"

import {
  addRecipients,
  notQueued,
  parseRecipients,
  recipientLine,
} from "./recipients"

describe("parseRecipients", () => {
  test("reads the formats people paste", () => {
    const { found, invalid } = parseRecipients(
      [
        "Jane Doe <jane@acme.com>",
        '"Smith, John" <john@acme.com>',
        "priya@acme.com, Priya Raman",
        "Wei Chen;wei@acme.com",
        "alex.morgan@acme.com",
      ].join("\n")
    )
    expect(found).toEqual([
      { email: "jane@acme.com", name: "Jane Doe" },
      { email: "john@acme.com", name: "Smith, John" },
      { email: "priya@acme.com", name: "Priya Raman" },
      { email: "wei@acme.com", name: "Wei Chen" },
      { email: "alex.morgan@acme.com", name: "Alex Morgan" },
    ])
    expect(invalid).toEqual([])
  })

  test("splits a line of several addresses and skips a CSV header", () => {
    const { found, invalid } = parseRecipients(
      "name,email\na@acme.com, b@acme.com; c@acme.com"
    )
    expect(found.map((r) => r.email)).toEqual([
      "a@acme.com",
      "b@acme.com",
      "c@acme.com",
    ])
    expect(invalid).toEqual([])
  })

  test("reads people by the header's columns, whatever their order", () => {
    const { found, invalid } = parseRecipients(
      [
        "Title;E-mail address;Last name;First name",
        'Engineer;jane@acme.com;Doe;"Jane, Dr"',
        "Designer;mailto:wei@acme.com;Chen;Wei",
        "Manager;;Raman;Priya",
      ].join("\n")
    )
    expect(found).toEqual([
      { email: "jane@acme.com", name: "Jane, Dr Doe" },
      { email: "wei@acme.com", name: "Wei Chen" },
    ])
    expect(invalid).toEqual(["Manager;;Raman;Priya"])
  })

  test("finds an address inside other text", () => {
    const { found, invalid } = parseRecipients(
      "Contact: jane.doe@acme.com (HR)\n<li>bo@acme.co.uk</li>"
    )
    expect(found).toEqual([
      { email: "jane.doe@acme.com", name: "Jane Doe" },
      { email: "bo@acme.co.uk", name: "Bo" },
    ])
    expect(invalid).toEqual([])
  })

  test("reports what isn't an address instead of guessing", () => {
    const { found, invalid } = parseRecipients("jane@acme\nJohn <john@>\nhello")
    expect(found).toEqual([])
    expect(invalid).toEqual(["jane@acme", "John <john@>", "hello"])
  })
})

test("the same address in another case is added once", () => {
  const result = addRecipients(
    [{ email: "Jane@Acme.com", name: "Jane" }],
    [
      { email: "jane@acme.com", name: "Jane again" },
      { email: "bo@acme.com", name: "Bo" },
      { email: "BO@acme.com", name: "Bo" },
    ]
  )
  expect(result.list.map((r) => r.email)).toEqual([
    "Jane@Acme.com",
    "bo@acme.com",
  ])
  expect(result.duplicates).toBe(2)
})

test("fills the list to the limit and hands back whoever doesn't fit", () => {
  const person = (n: number) => ({ email: `p${n}@acme.com`, name: `P${n}` })
  const current = [person(1), person(2)]
  const result = addRecipients(
    current,
    [person(2), person(3), person(4), person(5)],
    3
  )
  expect(result.list).toEqual([person(1), person(2), person(3)])
  expect(result).toMatchObject({ added: 1, duplicates: 1 })
  expect(result.overflow).toEqual([person(4), person(5)])
  expect(
    parseRecipients(result.overflow.map(recipientLine).join("\n")).found
  ).toEqual(result.overflow)
})

test("anyone the API didn't queue is reported as not sent", () => {
  const sent = [
    { email: "Jane@acme.com", name: "Jane" },
    { email: "bo@acme.com", name: "Bo" },
  ]
  expect(notQueued(sent, ["jane@acme.com"])).toEqual([sent[1]])
})
