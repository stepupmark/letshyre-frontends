import { expect, test } from "vitest"

import { sendDraftSchema } from "./draft.schema"

test("a send draft from an older release loads with what still fits", () => {
  expect(
    sendDraftSchema.parse({
      templateId: "t1",
      recipients: [{ email: "jane@acme.test" }],
      role: 5,
    })
  ).toEqual({ templateId: "t1", recipients: [], role: "", savedAt: 0 })
})
