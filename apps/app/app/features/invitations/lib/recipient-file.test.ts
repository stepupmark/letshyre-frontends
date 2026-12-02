import { describe, expect, it } from "vitest"

import { decodeText, rowsToText } from "./recipient-file"
import { parseRecipients } from "./recipients"

describe("rowsToText", () => {
  it("reads a sheet with a header row, gaps and a number column", () => {
    const text = rowsToText([
      ["Name", "Email", "Phone"],
      ["Jane Doe", "jane@example.com", 5550100],
      [null, "john.smith@example.com", null],
      [],
      ["Doe, Ana", "ana@example.com", null],
    ])
    expect(parseRecipients(text)).toEqual({
      found: [
        { name: "Jane Doe", email: "jane@example.com" },
        { name: "John Smith", email: "john.smith@example.com" },
        { name: "Doe, Ana", email: "ana@example.com" },
      ],
      invalid: [],
    })
  })

  it("keeps a cell with a line break on its own row", () => {
    expect(rowsToText([["Jane\nDoe", "jane@example.com"]])).toBe(
      "Jane Doe\tjane@example.com"
    )
  })
})

describe("decodeText", () => {
  const csv = "name,email\nJosé Núñez,jose@example.com"

  it("reads Excel's UTF-16 text export", () => {
    const codes = Uint16Array.from(String.fromCharCode(0xfeff) + csv, (c) =>
      c.charCodeAt(0)
    )
    const utf16 = new Uint8Array(codes.buffer)
    expect(decodeText(utf16)).toBe(csv)
  })

  it("reads a Windows-1252 CSV without garbling accents", () => {
    const latin = Uint8Array.from(csv, (c) => c.charCodeAt(0))
    expect(decodeText(latin)).toBe(csv)
  })

  it("reads UTF-8 with a byte order mark", () => {
    const utf8 = new Uint8Array([
      0xef,
      0xbb,
      0xbf,
      ...new TextEncoder().encode(csv),
    ])
    expect(decodeText(utf8)).toBe(csv)
  })
})
