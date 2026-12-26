import { beforeEach, expect, it } from "vitest"

import { savedPosts } from "./reader"

beforeEach(() => {
  localStorage.clear()
})

it("drops the oldest save past 200 instead of losing them all", () => {
  const saved = savedPosts("en")
  for (let i = 0; i < 201; i++) saved.toggle(`post-${i}`)
  const list = saved.read()
  expect(list).toHaveLength(200)
  expect(list[0]).toBe("post-200")
  expect(list).not.toContain("post-0")
})
