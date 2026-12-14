import { QueryClient } from "@tanstack/react-query"
import { expect, it, vi } from "vitest"

import { documentsToCheck } from "../lib/document-check"
import { verifyDocument } from "../services/candidate-onboarding.service"
import { documentCheckQuery } from "./candidate-onboarding.queries"

vi.mock("@/lib/api", () => ({ api: {} }))
vi.mock("../services/candidate-onboarding.service", () => ({
  verifyDocument: vi.fn(() => Promise.resolve({ kind: "verified" })),
}))

const pdf = (name: string) => new File(["%PDF"], name)

it("checks only the proof letter again when its type changes", async () => {
  const client = new QueryClient()
  const files = {
    resignation_letter: pdf("resignation.pdf"),
    experience_letter: pdf("experience.pdf"),
    present_offer: pdf("proof.pdf"),
  }
  const checked = async (type: "Relieving Letter" | "Offer Letter") => {
    vi.mocked(verifyDocument).mockClear()
    const docs = documentsToCheck({ ...files, notice_period_proof_type: type })
    await Promise.all(docs.map((doc) => client.query(documentCheckQuery(doc))))
    return vi.mocked(verifyDocument).mock.calls.map(([doc]) => doc.field)
  }

  expect(await checked("Relieving Letter")).toHaveLength(3)
  expect(await checked("Offer Letter")).toEqual(["present_offer"])
  expect(await checked("Relieving Letter")).toEqual([])
})
