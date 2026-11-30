import { useState } from "react"

import { accountStore } from "@/lib/storage"

const store = accountStore("candidate-search:viewed", { where: "session" })

const load = (): ReadonlySet<string> => {
  const saved = store.readJson()
  return new Set(Array.isArray(saved) ? saved.map(String) : [])
}

export function useViewed() {
  const [viewed, setViewed] = useState(load)

  const markViewed = (key: string) => {
    if (viewed.has(key)) return
    const next = new Set(viewed).add(key)
    setViewed(next)
    store.write(JSON.stringify([...next]))
  }

  return { viewed, markViewed }
}
