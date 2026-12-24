import { expect, it } from "vitest"

import { toShares } from "./shares"

const labels = (...names: string[]) =>
  toShares(names.map((name) => ({ name, count: 1, percentage: 1 }))).map(
    ({ label, count }) => [label, count]
  )

it("merges spellings of one skill without mixing up different ones", () => {
  expect(labels("React", "react", "Reacts", "Node.js", "nodejs")).toEqual([
    ["React", 3],
    ["Node.js", 2],
  ])
  expect(labels("C", "C++", "C#", "AWS", ".NET", "हिन्दी")).toHaveLength(6)
})
