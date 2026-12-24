import { useTranslation } from "@workspace/i18n/react"
import {
  AppWindowIcon,
  CheckIcon,
  MicIcon,
  MinusIcon,
  ScanFaceIcon,
  SquareIcon,
  VideoIcon,
  XIcon,
} from "lucide-react"

import { wait } from "@/components/art/delay"
import { SITE } from "@/lib/seo/site"

const CHECKS = [
  { id: "apps", icon: AppWindowIcon },
  { id: "access", icon: VideoIcon },
  { id: "face", icon: ScanFaceIcon },
  { id: "voice", icon: MicIcon },
] as const

/** The four checks the app runs before an interview, in a Windows window. HTML, so labels can wrap. */
export function AppChecks() {
  const { t } = useTranslation("download")

  return (
    <div aria-hidden className="overflow-hidden rounded-xl border bg-card">
      <div className="flex items-center gap-2 border-b bg-muted/40 ps-4 text-muted-foreground">
        <span className="flex-1 text-sm font-medium" translate="no">
          {SITE.name}
        </span>
        {[MinusIcon, SquareIcon, XIcon].map((Icon, i) => (
          <span key={i} className="grid h-9 w-10 place-items-center">
            <Icon className="size-3.5" />
          </span>
        ))}
      </div>
      <div className="flex flex-col gap-2 p-5 sm:p-6">
        <p className="text-lg/7 font-semibold tracking-tight text-pretty">
          {t("checks.title")}
        </p>
        <ul className="flex flex-col divide-y">
          {CHECKS.map(({ id, icon: Icon }, i) => (
            <li key={id} className="flex items-center gap-3 py-3.5 last:pb-0">
              <Icon className="size-5 shrink-0 text-muted-foreground" />
              <span className="min-w-0 flex-1 text-sm/5 wrap-break-word">
                {t(`checks.${id}`)}
              </span>
              <span
                className="pop grid size-5 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground"
                style={wait(300 + i * 200)}
              >
                <CheckIcon className="size-3" strokeWidth={3} />
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
