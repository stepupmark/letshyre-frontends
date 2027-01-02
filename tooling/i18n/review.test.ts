// usage: pnpm test:i18n

import assert from "node:assert/strict"
import { it } from "node:test"

import { revisions, unreviewed } from "./review.ts"

const english = new Map([
  ["auth", { title: "Sign in" }],
  ["home", { title: "Hire faster" }],
  ["candidateGuide", { title: "Candidate guide" }],
  ["employerGuide", { title: "Guide" }],
])
const hindi = new Map([
  ["auth", { title: "साइन इन करें" }],
  ["home", { title: "तेज़ी से भर्ती करें" }],
])
const current = revisions(english, hindi)
const review = {
  reviewer: "A reviewer",
  date: "2026-01-05",
  revisions: current,
}

it("accepts a review of the text as it stands including both guides", () => {
  assert.deepEqual(Object.keys(current), [
    "auth",
    "home",
    "candidateGuide",
    "employerGuide",
  ])
  assert.deepEqual(unreviewed(review, current), [])
})

it("asks again for only the namespace whose English or translation changed", () => {
  const newEnglish = new Map(english).set("home", { title: "Hire better" })
  assert.deepEqual(unreviewed(review, revisions(newEnglish, hindi)), ["home"])
  const newHindi = new Map(hindi).set("auth", { title: "लॉग इन करें" })
  assert.deepEqual(unreviewed(review, revisions(english, newHindi)), ["auth"])
})

it("asks for a namespace added since the review", () => {
  const more = new Map(english).set("jobs", { title: "Jobs" })
  assert.deepEqual(unreviewed(review, revisions(more, hindi)), ["jobs"])
})

it("rejects a missing record, reviewer or real past date", () => {
  for (const bad of [
    undefined,
    {},
    { ...review, reviewer: " " },
    { ...review, date: "2026-02-30" },
    { ...review, date: "2999-01-01" },
    { ...review, date: "" },
  ])
    assert.deepEqual(unreviewed(bad, current), [
      "auth",
      "home",
      "candidateGuide",
      "employerGuide",
    ])
})
