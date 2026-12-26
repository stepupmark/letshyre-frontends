import { HttpError, NetworkError } from "@workspace/api"
import type * as publicApi from "@workspace/api/public"
import { getLatestRelease } from "@workspace/api/public"
import { I18nProvider } from "@workspace/i18n/react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"

import download from "@/locales/en/download.json"

import { useDetectedOs } from "../hooks/use-detected-os"
import { GetInstaller } from "./get-installer"

vi.mock("@/lib/env", () => ({
  env: { VITE_API_BASE_URL: "https://api.example.test/" },
}))
vi.mock("../hooks/use-detected-os", () => ({ useDetectedOs: vi.fn() }))
vi.mock("@workspace/api/public", async (importOriginal) => ({
  ...(await importOriginal<typeof publicApi>()),
  getLatestRelease: vi.fn(),
}))

const latest = vi.mocked(getLatestRelease)
const detected = vi.mocked(useDetectedOs)
const button = () =>
  screen.queryByRole("link", { name: "Download for Windows" })

function renderInstaller() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  render(
    <I18nProvider lang="en" messages={{ en: { download } }}>
      <QueryClientProvider client={client}>
        <GetInstaller />
      </QueryClientProvider>
    </I18nProvider>
  )
  return client
}

describe("GetInstaller", () => {
  beforeEach(() => {
    latest.mockReset()
    detected.mockReturnValue("windows")
  })

  it("offers the installer before the lookup answers, then adds version and size", async () => {
    latest.mockResolvedValue({
      platform: "windows",
      available: true,
      version: "1.4.9",
      filename: "LetsHyre.exe",
      sizeBytes: 114943211,
    })
    renderInstaller()

    expect(button()).toHaveAttribute(
      "href",
      "https://api.example.test/commonapp/v1/desktop_app/windows/download/"
    )
    expect(await screen.findByText(/Version 1.4.9/)).toHaveTextContent(
      "Version 1.4.9 · 110 MB"
    )
  })

  it("keeps the installer when the lookup fails", async () => {
    latest.mockRejectedValue(new NetworkError("offline"))
    const client = renderInstaller()

    await waitFor(() => {
      expect(client.getQueryCache().getAll()[0]?.state.status).toBe("error")
    })
    expect(button()).toBeInTheDocument()
  })

  it("takes the installer away when there's no build", async () => {
    latest.mockRejectedValue(new HttpError(404))
    renderInstaller()

    expect(
      await screen.findByText(/installer isn't available right now/)
    ).toBeInTheDocument()
    expect(button()).not.toBeInTheDocument()
  })

  it("offers a selectable page link when clipboard access is denied", async () => {
    const user = userEvent.setup()
    vi.spyOn(navigator.clipboard, "writeText").mockRejectedValueOnce(
      new Error("denied")
    )
    latest.mockReturnValue(new Promise(() => undefined))
    detected.mockReturnValue("mac")
    renderInstaller()

    await user.click(screen.getByRole("button", { name: download.copyLink }))
    const link = await screen.findByRole("textbox", {
      name: download.copyManually,
    })
    expect(link).toHaveValue(window.location.origin + window.location.pathname)
    expect(link).toHaveFocus()
    expect(screen.queryByText(download.copied)).not.toBeInTheDocument()
  })

  it("offers a second try once the download is clicked", async () => {
    latest.mockReturnValue(new Promise(() => undefined))
    renderInstaller()
    const link = button()
    link?.addEventListener("click", (event) => {
      event.preventDefault()
    })
    if (link) await userEvent.click(link)

    expect(screen.getByRole("link", { name: "try again" })).toHaveAttribute(
      "href",
      expect.stringContaining("/desktop_app/windows/download/")
    )
  })
})
