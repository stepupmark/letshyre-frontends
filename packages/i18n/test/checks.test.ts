import { describe, expect, it } from "vitest"

import type { Catalog } from "../src/create-i18n.ts"
import {
  checkCatalog,
  findUnusedKeys,
  pluralCategories,
} from "../src/node/checks.ts"

describe("plural categories", () => {
  it("matches CLDR for arabic, russian and japanese", () => {
    expect(pluralCategories("ar")).toHaveLength(6)
    expect(pluralCategories("ru")).toHaveLength(4)
    expect(pluralCategories("ja")).toEqual(["other"])
  })
})

const en = {
  title: "Hi {{name}}",
  n_one: "{{count}} job",
  n_other: "{{count}} jobs",
}

const kinds = (target: Catalog) =>
  checkCatalog("ru", "x", en, target).map((i) => `${i.kind}:${i.key}`)

describe("checkCatalog", () => {
  it("passes a complete translation", () => {
    expect(
      checkCatalog("ja", "x", en, {
        title: "{{name}}さん",
        n_other: "{{count}} 件",
      })
    ).toEqual([])
  })

  it("flags missing keys", () => {
    expect(kinds({})).toEqual(["missing:title", "missing:n"])
  })

  it("preserves repeated variables and balanced numeric and named tags", () => {
    const source = { link: "<0><b>{{name}}</b></0> {{name}}" }
    const check = (link: string) =>
      checkCatalog("de", "x", source, { link }).map((i) => i.kind)
    expect(check("{{name}} <0><b>{{name}}</b></0>")).toEqual([])
    expect(check("<0><b>{{name}}</b></0>")).toEqual(["placeholders"])
    expect(check("<0><b>{{name}}</0></b> {{name}}")).toEqual(["markup"])
    expect(check("<0><b>{{name}}</b> {{name}}")).toEqual(["markup"])
  })

  it("flags plurals without every form the locale needs", () => {
    expect(
      kinds({ title: "{{name}}", n_one: "{{count}}", n_other: "{{count}}" })
    ).toEqual(["plural:n"])
  })

  it("flags invented placeholders in plural forms and stale keys", () => {
    expect(
      kinds({
        title: "{{name}}",
        n_one: "{{x}}",
        n_few: "a",
        n_many: "a",
        n_other: "a",
        gone: "z",
      })
    ).toEqual(["placeholders:n", "extra:gone"])
  })

  it("blocks blank text and invalid values inside lists and plurals", () => {
    const issues = checkCatalog(
      "de",
      "x",
      { steps: ["First", "Next"], n_one: "One", n_other: "Several" },
      { steps: ["  ", null], n_one: "Eine", n_other: " " } as unknown as Catalog
    )
    expect(issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ key: "steps.0", kind: "blank" }),
        expect.objectContaining({ key: "steps.1", kind: "invalid" }),
        expect.objectContaining({ key: "n_other", kind: "blank" }),
      ])
    )
  })
})

describe("findUnusedKeys", () => {
  const catalogs = new Map<string, Catalog>([
    [
      "home",
      {
        hero: { title: "T", body: "B" },
        faq: ["q1"],
        jobs_one: "1",
        jobs_other: "n",
        ghost: "x",
      },
    ],
  ])

  it("counts literal keys, namespaced keys, parents and plural bases as used", () => {
    const sources = [
      't("hero.title")',
      "t('home:jobs', { count })",
      "t(`faq`, { returnObjects: true })",
      't("hero.body")',
    ]
    expect(findUnusedKeys(catalogs, sources)).toEqual(["home:ghost"])
  })
})
