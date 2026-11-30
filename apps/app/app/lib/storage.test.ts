// @vitest-environment jsdom
import { beforeEach, expect, test } from "vitest"

import { claimAccountData, clearAccountData } from "./account-data"
import { accountStore, deviceStore } from "./storage"

const signInAs = (id: number) => {
  localStorage.setItem("user", JSON.stringify({ role: "Candidate", id }))
}

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
})

test("another account never sees what the last one kept, and sign-out drops it", () => {
  const searches = accountStore("recent-searches")
  const viewed = accountStore("viewed", { where: "session" })
  const hint = deviceStore("lastSignIn")

  signInAs(1)
  claimAccountData()
  searches.write('["nurse jobs in Pune"]')
  viewed.write('["7"]')
  hint.write("candidate")

  signInAs(2)
  expect(searches.readJson()).toBeNull()
  claimAccountData()
  signInAs(1)
  expect(searches.read()).toBeNull()
  expect(viewed.read()).toBeNull()

  searches.write('["x"]')
  clearAccountData()
  expect(searches.read()).toBeNull()
  expect(hint.read()).toBe("candidate")
})

test("a value saved under the old shared key moves to the account once", () => {
  localStorage.setItem("saved-searches:v1", '["q=react"]')
  signInAs(1)
  const saved = accountStore("saved-searches", {
    legacyKey: "saved-searches:v1",
  })

  expect(saved.readJson()).toEqual(["q=react"])
  expect(localStorage.getItem("saved-searches:v1")).toBeNull()
  expect(saved.readJson()).toEqual(["q=react"])
})

test("unreadable JSON reads as nothing instead of throwing", () => {
  const store = deviceStore("broken")
  store.write("{not json")
  expect(store.readJson()).toBeNull()
})
