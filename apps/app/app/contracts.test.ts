import { payloadOf } from "@workspace/api"
import { readFileSync } from "node:fs"
import { expect, test } from "vitest"

import { CONTRACTS } from "./contracts"

const fixture = (name: string): unknown =>
  JSON.parse(
    readFileSync(new URL(`../e2e/api/${name}.json`, import.meta.url), "utf8")
  )

test.each(CONTRACTS.map((contract) => [contract.fixture, contract] as const))(
  "%s matches what the app expects",
  (name, { schemas }) => {
    for (const schema of schemas)
      expect(() => schema.parse(payloadOf(fixture(name)))).not.toThrow()
  }
)
