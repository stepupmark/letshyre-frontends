import { axe, expect, reply, test } from "./fixtures"

// 3 × 2, so the crop has to turn it into a square
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAMAAAACCAIAAAASFvFNAAAAEElEQVR4nGM40OAAQQxwFgBdFAkBHDemdQAAAABJRU5ErkJggg==",
  "base64"
)

/** Width and height of the JPEG after `marker`, walking its segments to the frame header. */
const jpegSize = (body: Buffer, marker: string) => {
  let i = body.indexOf(Buffer.from([0xff, 0xd8]), body.indexOf(marker)) + 2
  while (body[i] === 0xff && body[i + 1] !== 0xc0 && body[i + 1] !== 0xc2)
    i += 2 + body.readUInt16BE(i + 2)
  return [body.readUInt16BE(i + 7), body.readUInt16BE(i + 5)]
}
const pdf = (name: string) => ({
  name,
  mimeType: "application/pdf",
  buffer: Buffer.from("%PDF-1.4 test"),
})

test("a new candidate sets up their profile from photo to resume review", async ({
  page,
  api,
  signInAs,
  browserName,
}) => {
  test.slow(true, "the longest journey, close to 30s on a busy machine")
  let complete = false
  let sent = ""
  let sentBytes: Buffer = Buffer.alloc(0)
  let polls = 0
  let uploads = 0
  let proofCheck = ""
  let holdCheck = true
  await api({
    "POST /user/v1/verify_candidate_document/": async (route) => {
      const body = route.request().postData() ?? ""
      if (body.includes('name="notice_period_prof"')) proofCheck = body
      if (body.includes('filename="broken.pdf"'))
        return reply(route, { success: false, message: "Server error" }, 500)
      if (body.includes('filename="relieving.pdf"'))
        while (holdCheck) await new Promise((wait) => setTimeout(wait, 50))
      const wrong = body.includes('filename="wrong.pdf"')
      const data = {
        expected_doc_type: "RELIEVING_LETTER",
        detected_document_type: wrong
          ? "EXPERIENCE_LETTER"
          : "RELIEVING_LETTER",
        confidence_score: 0.88,
        summary_reason: wrong
          ? "No last working day or relieving statement."
          : "Titled relieving letter, signed on company letterhead.",
        red_flags: wrong ? ["No relieving statement"] : [],
        verified: !wrong,
      }
      await (wrong
        ? reply(
            route,
            {
              success: false,
              status: 400,
              message: "Document verification failed.",
              data,
            },
            400
          )
        : reply(route, { success: true, data }))
    },
    "POST /user/v1/candidate_profile/": async (route) => {
      const body = route.request().postData()
      if (body) {
        sent = body
        sentBytes = route.request().postDataBuffer() ?? sentBytes
        complete = true
      }
      await reply(route, {
        success: true,
        data: { is_profile: complete },
      })
    },
    "POST /user/v1/candidate_resume_ai/upload/": (route) =>
      reply(route, { success: true, data: { job_id: `job-${uploads++}` } }),
    "GET /user/v1/candidate_resume_ai/status/job-0/": (route) =>
      reply(route, {
        success: true,
        data: {
          status: "failed",
          ai_resume_id: null,
          error_message: "Invalid resume",
          missing_fields: ["phone number", "email"],
          suggested_roles: {},
        },
      }),
    "GET /user/v1/candidate_resume_ai/status/job-1/": (route) =>
      reply(route, {
        success: true,
        data:
          ++polls < 2
            ? { status: "processing" }
            : {
                status: "completed",
                ai_resume_id: 88,
                suggested_roles: {
                  suggested_roles: ["Frontend Developer", "UI Engineer"],
                },
              },
      }),
    "GET /user/v1/candidate_resume_ai/review_data/job-1/": (route) =>
      reply(route, {
        success: true,
        data: {
          data: {
            skills: ["React", "CSS"],
            experience: [
              {
                role: "Frontend Developer",
                company: "Finch",
                duration: "2 years 6 months",
              },
            ],
            education: [],
            projects: [],
            certifications: [],
          },
        },
      }),
    "POST /user/v1/candidate_resume_ai/skills_for_role/": (route) =>
      reply(route, {
        success: true,
        data: { skills: ["React", "TypeScript", "Accessibility"] },
      }),
  })
  await signInAs("candidate")
  await page.goto("/candidate/jobs")
  await expect(page).toHaveURL("/candidate/onboarding")

  // leaving a field empty flags that field only
  await page.getByLabel("Aadhaar number").click()
  await page.keyboard.press("Tab")
  await expect(page.getByText("Enter your Aadhaar number")).toBeVisible()
  await expect(page.getByText("Enter your street address")).toBeHidden()

  await page.getByLabel("Gender").click()
  await page.getByRole("option", { name: "Female" }).click()
  const dob = page.getByRole("group", { name: "Date of birth" })
  await dob.getByLabel("Day").fill("31")
  await dob.getByLabel("Month").fill("2")
  await dob.getByLabel("Year").fill("1999")
  await page.getByLabel("Aadhaar number").fill("2345 6789 0125")
  await page.getByLabel("Address", { exact: true }).fill("12 Marine Drive")
  await page.getByLabel("City", { exact: true }).fill("Kochi")
  await page.getByLabel("State", { exact: true }).fill("Kerala")
  await page.getByLabel("PIN code").fill("682031")
  await page.getByRole("button", { name: "Continue" }).click()
  await expect(page.getByText("Enter a valid date")).toBeVisible()
  await expect(page.getByText("Enter a valid Aadhaar number")).toBeVisible()
  await dob.getByLabel("Day").fill("12")
  await expect(dob.getByLabel("Month")).toHaveValue("02")
  // a fixed error goes as soon as the value is right, without leaving the field
  await expect(page.getByText("Enter a valid date")).toBeHidden()
  await page.getByLabel("Aadhaar number").fill("234567890124")
  await expect(page.getByLabel("Aadhaar number")).toHaveValue("2345 6789 0124")
  await page.getByRole("button", { name: "Continue" }).click()

  await page.getByRole("button", { name: "Continue" }).click()
  await expect(page.getByText("Add your photo")).toBeVisible()
  await page
    .getByLabel("Upload a photo")
    .setInputFiles({ name: "me.png", mimeType: "image/png", buffer: PNG })
  const crop = page.getByRole("dialog", { name: "Adjust your photo" })
  await expect(crop.getByRole("button", { name: "Save" })).toBeEnabled()
  await axe(page)
  await crop.getByRole("button", { name: "Save" }).click()
  await expect(crop).toBeHidden()
  await expect(
    page.getByRole("img", { name: "Your profile photo" })
  ).toBeVisible()
  await page.getByRole("button", { name: "Continue" }).click()

  // going Back from a field doesn't flag it
  await page.getByLabel("Current or last company").click()
  await page.getByRole("button", { name: "Back" }).click()
  await page.getByRole("button", { name: "Continue" }).click()
  await expect(page.getByText("Enter the company name")).toBeHidden()
  await page.getByLabel("Current or last company").fill("Finch")
  await page.getByRole("button", { name: "Choose from a calendar" }).click()
  await page.getByRole("gridcell").filter({ hasText: /^28$/ }).first().click()
  await expect(
    page.getByRole("group", { name: "Last working day" }).getByLabel("Day")
  ).toHaveValue("28")
  // desired filled first is still checked once expected pay is known
  const desiredLow = page.getByText(
    "Desired pay must be higher than your expected pay"
  )
  const expectedLow = page.getByText(
    "Expected pay can't be lower than your current pay"
  )
  await page.getByLabel("Desired pay (LPA)").fill("2")
  await page.getByLabel("Current pay (LPA)").fill("8.5")
  await page.getByLabel("Expected pay (LPA)").fill("9")
  await page.keyboard.press("Tab")
  await expect(desiredLow).toBeVisible()
  await page.getByLabel("Current pay (LPA)").fill("12")
  await page.keyboard.press("Tab")
  await expect(expectedLow).toBeVisible()
  await page.getByLabel("Industry you want to work in").click()
  await page.getByRole("option", { name: "Information technology" }).click()
  await page.getByLabel("Where you'd like to work").fill("Kochi, Bengaluru")
  await page.getByLabel("Where you'd like to work").press("Enter")
  await page.getByRole("button", { name: "Continue" }).click()
  await expect(expectedLow).toBeVisible()
  // fixing the other side of a comparison clears it too
  await page.getByLabel("Current pay (LPA)").fill("8")
  await expect(expectedLow).toBeHidden()
  await page.getByLabel("Desired pay (LPA)").fill("9")
  await page.getByRole("button", { name: "Continue" }).click()
  await expect(desiredLow).toBeVisible()
  await page.getByLabel("Expected pay (LPA)").fill("8.5")
  await expect(desiredLow).toBeHidden()
  await page.getByRole("button", { name: "Continue" }).click()

  const documents = page.getByRole("region", { name: "Documents" })
  const offerLetter = page.getByRole("button", { name: /^Offer letter PDF/ })
  const relievingLetter = page.getByRole("button", {
    name: /^Relieving letter PDF/,
  })
  const proofType = page.getByRole("combobox", {
    name: "Type of notice period proof (optional)",
  })
  // the chosen proof type is asked for as a letter of its own
  await expect(offerLetter).toBeHidden()
  await expect(relievingLetter).toBeHidden()
  await expect(documents.getByText("0 of 2 added")).toBeVisible()
  const files = page.locator('input[type="file"]')
  await files.nth(0).setInputFiles(pdf("resignation.pdf"))
  await files.nth(0).setInputFiles(pdf("experience.pdf"))
  await proofType.click()
  await page.getByRole("option", { name: "Offer letter" }).click()
  await expect(offerLetter).toBeVisible()
  // it sits under the proof type, not in the documents list
  await expect(
    documents.getByRole("button", { name: /^Offer letter/ })
  ).toHaveCount(0)
  await files.nth(0).setInputFiles(pdf("offer.pdf"))
  await expect(page.getByText("offer.pdf")).toBeVisible()
  // taking the choice back drops that letter too
  await proofType.click()
  await page.getByRole("option", { name: "None" }).click()
  await expect(proofType).toContainText("None")
  await expect(offerLetter).toBeHidden()
  await proofType.click()
  await page.getByRole("option", { name: "Relieving letter" }).click()
  await expect(relievingLetter).toBeVisible()
  await expect(offerLetter).toBeHidden()
  await expect(page.getByText("offer.pdf")).toBeHidden()
  await expect(documents.getByText("2 of 2 added")).toBeVisible()

  // the photo and letters survive a refresh, once they're in IndexedDB
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          new Promise<number>((resolve) => {
            const open = indexedDB.open("letshyre-drafts")
            open.onsuccess = () => {
              const count = open.result
                .transaction("candidate-onboarding-files")
                .objectStore("candidate-onboarding-files")
                .count()
              count.onsuccess = () => {
                resolve(count.result)
                open.result.close()
              }
            }
          })
      )
    )
    .toBe(3)
  await page.waitForTimeout(800)
  await page.reload()
  // Aadhaar isn't kept on the device, so the refresh asks for it again
  await expect(page.getByLabel("Aadhaar number")).toHaveValue("")
  await page.getByLabel("Aadhaar number").fill("234567890124")
  for (let step = 0; step < 3; step++)
    await page.getByRole("button", { name: "Continue" }).click()
  await expect(page.getByText("experience.pdf")).toBeVisible()
  // a chosen proof type needs its letter before moving on
  await page.getByRole("button", { name: "Continue" }).click()
  await expect(page.getByText("Upload this document")).toBeVisible()
  // a letter whose check failed holds the step until it's checked or removed
  await files.nth(0).setInputFiles(pdf("broken.pdf"))
  await expect(
    page.getByText("Couldn't check this letter. Check again or remove it.")
  ).toBeVisible()
  await expect(documents.getByText("1 needs attention")).toBeVisible()
  await page.getByRole("button", { name: "Continue" }).click()
  await expect(page.getByRole("button", { name: "Check again" })).toBeFocused()
  await page.getByRole("button", { name: "Remove", exact: true }).click()
  await expect(page.getByText("broken.pdf")).toBeHidden()
  await files.nth(0).setInputFiles(pdf("wrong.pdf"))
  await expect(page.getByText("Upload this document")).toBeHidden()
  // a letter that isn't what it claims holds the step until it's replaced
  await expect(
    page.getByText("This looks like a different document")
  ).toBeVisible()
  await expect(
    page.getByText("Found: Experience letter · Expected: Relieving letter")
  ).toBeVisible()
  await expect(documents.getByText("1 needs attention")).toBeVisible()
  await axe(page)
  await page.getByRole("button", { name: "Continue" }).click()
  await expect(page.getByRole("button", { name: "Replace file" })).toBeFocused()
  const chooser = page.waitForEvent("filechooser")
  await page.getByRole("button", { name: "Replace file" }).click()
  await (await chooser).setFiles(pdf("relieving.pdf"))
  await expect(page.getByText("relieving.pdf")).toBeVisible()
  await expect(
    page.getByText("This looks like a different document")
  ).toBeHidden()
  // Continue waits for a check still running instead of skipping it
  await expect(page.getByText("Reading the letter")).toBeVisible()
  await page.getByRole("button", { name: "Continue" }).click()
  await expect(page.getByRole("button", { name: "Continue" })).toBeDisabled()
  await expect(page.getByRole("heading", { name: "Your resume" })).toBeHidden()
  holdCheck = false
  expect(proofCheck).toMatch(
    /name="notice_period_prof_type"\r\n\r\nRelieving Letter/
  )

  await expect(page.getByRole("heading", { name: "Your resume" })).toBeVisible()
  // the server's reason and missing fields are shown as sent
  await files.nth(0).setInputFiles(pdf("no-contact.pdf"))
  await expect(page.getByText("Invalid resume")).toBeVisible()
  await expect(
    page.getByText(
      "Your resume is missing your phone number and email. Add them and upload the file again."
    )
  ).toBeVisible()
  await page.getByRole("button", { name: "Upload again" }).click()
  await files.nth(0).setInputFiles(pdf("resume.pdf"))
  await expect(
    page.getByRole("listitem").filter({ hasText: "Reading your resume" })
  ).toBeVisible()
  await expect(
    page.getByRole("radio", { name: "Frontend Developer" })
  ).toHaveAttribute("aria-checked", "true")
  await expect(page.getByText("Accessibility")).toBeVisible()
  await expect(page.getByRole("button", { name: "Remove CSS" })).toHaveCount(0)
  await axe(page)
  await page.getByRole("button", { name: "Continue" }).click()

  await expect(page.getByText("Frontend Developer, 2 skills")).toBeVisible()
  await page.getByRole("button", { name: "Finish" }).click()
  await expect(
    page.getByRole("heading", { name: "Your profile is ready!" })
  ).toBeVisible()
  await expect(
    page.getByRole("link", { name: "Start AI interview" })
  ).toHaveAttribute("href", "/candidate/interview-guide")

  const field = (name: string) =>
    new RegExp(`name="${name}"\\r\\n\\r\\n([^\\r]*)`).exec(sent)?.[1]
  expect(field("aadhar_number")).toBe("234567890124")
  expect(field("gender")).toBe("Female")
  expect(field("location")).toBe("Kochi")
  expect(field("address")).toBe("12 Marine Drive, Kochi, Kerala 682031")
  expect(field("preferred_industry")).toBe("Information technology")
  expect(field("preferred_locations")).toBe('["Kochi","Bengaluru"]')
  expect(field("notice_period_prof_type")).toBe("Relieving Letter")
  expect(field("selected_role")).toBe("Frontend Developer")
  expect(field("resume_id")).toBe("88")
  expect(field("total_experience_years")).toBe("2.6")
  expect(field("is_profile")).toBe("true")
  expect(JSON.parse(field("parsed_resume_data") ?? "{}")).toMatchObject({
    skills: ["React", "CSS"],
  })
  expect(sent).toContain(
    'name="profile_photo"; filename="profile_photo.jpg"\r\nContent-Type: image/jpeg'
  )
  // Playwright's WebKit leaves file bytes out of the request body
  if (browserName !== "webkit")
    expect(jpegSize(sentBytes, 'filename="profile_photo.jpg"')).toEqual([
      720, 720,
    ])
  expect(sent).toContain('name="notice_period_prof"; filename="relieving.pdf"')
  expect(sent).not.toContain('name="present_offer"')
})

test("signing out of onboarding leaves no draft on the device", async ({
  page,
  api,
  signInAs,
}) => {
  await api({
    "POST /user/v1/candidate_profile/": (route) =>
      reply(route, { success: true, data: { is_profile: false } }),
    // held, so the page stays put to be checked
    "POST /user/v1/logout_cookie/": () => new Promise(() => undefined),
  })
  await signInAs("candidate")
  await page.goto("/candidate/onboarding")
  await page.getByLabel("City", { exact: true }).fill("Kochi")
  await expect(page.getByRole("status")).toHaveText(
    "Draft saved on this device"
  )

  await page.getByRole("button", { name: "Sign out" }).click()
  await expect(
    page.getByRole("button", { name: "Signing out…" })
  ).toBeDisabled()
  expect(
    await page.evaluate(() =>
      Object.keys(localStorage).filter((key) => key.startsWith("draft:"))
    )
  ).toEqual([])
})

test("a reload that can't refresh the session offers a retry, not an empty form", async ({
  page,
  api,
  signInAs,
}) => {
  let blocked = true
  await api({
    "POST /user/v1/candidate_profile/": (route) =>
      blocked
        ? reply(route, { detail: "no token" }, 401)
        : reply(route, { success: true, data: { is_profile: false } }),
    "POST /user/v1/login_refresh_cookie/": (route) => route.abort(),
  })
  await signInAs("candidate")
  await page.goto("/candidate/onboarding")

  const retry = page.getByRole("button", { name: "Try again" })
  await expect(retry).toBeVisible()
  await expect(page.getByLabel("Aadhaar number")).toHaveCount(0)
  blocked = false
  await retry.click()
  await expect(page.getByLabel("Aadhaar number")).toBeVisible()
})
