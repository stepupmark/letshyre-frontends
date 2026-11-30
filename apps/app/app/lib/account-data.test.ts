// @vitest-environment jsdom
import { beforeEach, expect, test } from "vitest"

import { claimAccountData, clearAccountData } from "./account-data"
import { loadDraft, saveDraft } from "./draft"

const signInAs = (id: number) => {
  localStorage.setItem("user", JSON.stringify({ role: "Employer", id }))
}

beforeEach(() => {
  localStorage.clear()
})

test("another account never sees the drafts the last one left", () => {
  signInAs(1)
  claimAccountData()
  saveDraft("employer-onboarding", { pan: "ABCDE1234F" })

  claimAccountData()
  expect(loadDraft("employer-onboarding")).toEqual({ pan: "ABCDE1234F" })

  signInAs(2)
  claimAccountData()
  expect(loadDraft("employer-onboarding")).toBeNull()
})

test("a draft the old app left reaches only the session that carried over from it", () => {
  localStorage.setItem(
    "employer_onboarding_draft",
    '{"pan_number":"ABCDE1234F"}'
  )
  signInAs(1)
  claimAccountData()
  expect(localStorage.getItem("employer_onboarding_draft")).not.toBeNull()

  signInAs(2)
  claimAccountData()
  expect(localStorage.getItem("employer_onboarding_draft")).toBeNull()
})

test("signing out drops the old app's drafts too", () => {
  localStorage.setItem("employee-profile-draft", "{}")
  clearAccountData()
  expect(localStorage.getItem("employee-profile-draft")).toBeNull()
})
