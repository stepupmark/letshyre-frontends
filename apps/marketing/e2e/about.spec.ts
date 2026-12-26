import { expect, test } from "./fixtures.ts"

test("hero and closing actions link to the correct sign-up pages", async ({
  page,
}) => {
  await page.goto("/en/about")
  for (const cta of [
    page.locator("main header"),
    page.getByRole("region", { name: "Ready to hire or get hired?" }),
  ]) {
    await expect(
      cta.getByRole("link", { name: "Start hiring" })
    ).toHaveAttribute("href", /\/employer\/register\?lang=en$/)
    await expect(
      cta.getByRole("link", { name: "Create your profile" })
    ).toHaveAttribute("href", /\/candidate\/register\?lang=en$/)
  }
})
