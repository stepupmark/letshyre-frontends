import { expect, reply, test } from "./fixtures"
import { MOCKS } from "./mocks"

test("lowering video retention warns about deletion before it saves", async ({
  page,
  api,
  signIn,
}) => {
  const url = "/commonapp/v1/admin/settings/system-config/"
  let sent: unknown
  await api({
    ...MOCKS,
    [`PATCH ${url}`]: async (route) => {
      sent = route.request().postDataJSON()
      await reply(route, {
        success: true,
        data: {
          id: 1,
          maintenance_mode: false,
          max_file_upload_size_mb: 25,
          api_rate_limit_per_min: 600,
          default_video_retention_days: 7,
        },
      })
    },
  })
  await signIn()
  await page.goto("/dashboard/settings")

  await page.getByLabel("Video retention").fill("7")
  await page.getByRole("button", { name: "Save changes" }).click()
  const confirm = page.getByRole("alertdialog")
  await expect(confirm).toContainText("Recordings older than 7 days")
  await expect(confirm).toContainText("180 → 7 days")
  expect(sent).toBeUndefined()

  await confirm.getByRole("button", { name: "Save and delete" }).click()
  await expect(confirm).toBeHidden()
  expect(sent).toEqual({ default_video_retention_days: 7 })
})

test("a gateway keeps its own provider and asks before going live", async ({
  page,
  api,
  signIn,
}) => {
  let sent: unknown
  await api({
    "GET /finances/v1/payment_gateway_managment/": {
      success: true,
      data: [
        {
          id: 9,
          name: "cashfree",
          display_name: "Cashfree",
          config: {
            credentials: { client_id: "cf_1234", client_secret: "cf_secret" },
            is_sandbox: true,
          },
        },
      ],
    },
    "PUT /finances/v1/payment_gateway_managment_detail/9/": async (route) => {
      sent = route.request().postDataJSON()
      await reply(route, { success: true })
    },
  })
  await signIn()
  await page.goto("/dashboard/payment-gateways")

  await page.getByRole("button", { name: "Actions for Cashfree" }).click()
  await page.getByRole("menuitem", { name: "Edit" }).click()
  await page.getByRole("radio", { name: "Live" }).click()
  await page.getByRole("button", { name: "Save changes" }).click()
  const confirm = page.getByRole("alertdialog")
  await expect(confirm).toContainText("charged real money")
  expect(sent).toBeUndefined()

  await confirm.getByRole("button", { name: "Go live" }).click()
  await expect(page.getByRole("dialog")).toBeHidden()
  expect(sent).toMatchObject({ name: "cashfree", is_sandbox: false })
})
