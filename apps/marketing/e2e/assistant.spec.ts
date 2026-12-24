import { axe, expect, test } from "./fixtures.ts"
import { mockApi } from "./mock-api.ts"

test("the assistant opens from home, answers and passes axe", async ({
  page,
}) => {
  await mockApi(page)
  await page.route("**/commonapp/v1/chatbot/chat/", (route) =>
    route.fulfill({
      json: {
        success: true,
        data: { session_id: "s1", response: "Employers **post a job**." },
      },
    })
  )
  await page.goto("/en")

  const launcher = page.getByRole("button", { name: "Open chat assistant" })
  const reject = page.getByRole("button", { name: "Reject", exact: true })
  await expect(launcher.or(reject)).toBeVisible()
  if (await reject.isVisible()) await reject.click()
  await launcher.click()
  const dialog = page.getByRole("dialog", { name: "LetsHyre Assistant" })
  await expect(dialog).toBeVisible()

  await dialog.getByRole("tab", { name: "For employers" }).click()
  await dialog
    .getByRole("button", { name: "How does it work for employers?" })
    .click()
  await expect(dialog.getByText("post a job")).toBeVisible()

  await axe(page, '[role="dialog"]')

  await page.keyboard.press("Escape")
  await expect(launcher).toBeFocused()
})

test("a chat that can't load can be closed, and loads on retry", async ({
  page,
  context,
}) => {
  await mockApi(page)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/en")
  const launcher = page.getByRole("button", { name: "Open chat assistant" })
  const reject = page.getByRole("button", { name: "Reject", exact: true })
  await expect(launcher.or(reject)).toBeVisible()
  if (await reject.isVisible()) await reject.click()

  await context.setOffline(true)
  await launcher.click()
  const dialog = page.getByRole("dialog", { name: "LetsHyre Assistant" })
  const retry = dialog.getByRole("button", { name: "Try again" })
  await expect(retry).toBeDisabled()
  await dialog.getByRole("button", { name: "Close chat" }).click()
  await expect(dialog).toBeHidden()

  await context.setOffline(false)
  await launcher.click()
  await Promise.all([page.waitForEvent("load"), retry.click()])
  await launcher.click()
  await expect(dialog.getByRole("tab", { name: "For employers" })).toBeVisible()
})

test("other pages don't load the assistant", async ({ page }) => {
  await page.goto("/en/about")
  await expect(
    page.getByRole("button", { name: "Open chat assistant" })
  ).toHaveCount(0)
})
