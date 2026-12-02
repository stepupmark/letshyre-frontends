import { describe, expect, it } from "vitest"

import { rowsToText } from "./recipient-file"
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
        { name: "Doe Ana", email: "ana@example.com" },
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
