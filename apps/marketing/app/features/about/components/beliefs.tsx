import { useTranslation } from "@workspace/i18n/react"
import { LockKeyholeIcon, UserRoundCheckIcon, WalletIcon } from "lucide-react"
import { useId } from "react"

import { Section, SectionHeader } from "@/components/section"

const BELIEFS = [
  { id: "people", icon: UserRoundCheckIcon },
  { id: "free", icon: WalletIcon },
  { id: "private", icon: LockKeyholeIcon },
] as const

export function Beliefs() {
  const { t } = useTranslation("about")
  const id = useId()

  return (
    <Section
      aria-labelledby={id}
      className="border-y bg-muted/40 py-10 sm:py-14"
    >
      <SectionHeader id={id} title={t("beliefs.title")} />
      <ul className="mt-6 grid gap-6 sm:mt-8 md:grid-cols-3 md:gap-10 lg:gap-16">
        {BELIEFS.map(({ id: belief, icon: Icon }) => (
          <li key={belief} className="flex flex-col gap-2">
            <Icon aria-hidden className="mb-2 size-6 text-brand-text" />
            <h3 className="long-words:md:max-lg:text-base text-xl font-semibold tracking-tight text-balance wrap-break-word">
              {t(`beliefs.items.${belief}.title`)}
            </h3>
            <p className="text-pretty text-muted-foreground">
              {t(`beliefs.items.${belief}.body`)}
            </p>
          </li>
        ))}
      </ul>
    </Section>
  )
}
