import { BeforeInstall } from "./components/before-install"
import { DownloadFaq } from "./components/download-faq"
import { DownloadHero } from "./components/download-hero"
import { InstallSteps } from "./components/install-steps"

export function DownloadPage() {
  return (
    // keeps Korean and Japanese words whole at the end of a line
    <div className="[&:lang(ja)]:[word-break:auto-phrase] [&:lang(ko)]:break-keep">
      <DownloadHero />
      <BeforeInstall />
      <InstallSteps />
      <DownloadFaq />
    </div>
  )
}
