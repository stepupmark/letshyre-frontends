import { LOCALE_ENGLISH_NAMES, LOCALE_NAMES } from "@workspace/i18n"
import { useTranslation } from "@workspace/i18n/react"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "@workspace/ui/components/command"
import { Check } from "lucide-react"

import { APP_LOCALES, changeLocale, locale } from "@/lib/i18n"

export function LanguageDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { t } = useTranslation("shell")
  const languages = [locale, ...APP_LOCALES.filter((l) => l !== locale)]

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t("user.language")}
      description={t("user.searchLanguage")}
    >
      <Command>
        <CommandInput placeholder={t("user.searchLanguage")} />
        <CommandList>
          <CommandEmpty>{t("user.noLanguage")}</CommandEmpty>
          {languages.map((l) => (
            <CommandItem
              key={l}
              value={l}
              keywords={[LOCALE_NAMES[l], LOCALE_ENGLISH_NAMES[l]]}
              onSelect={() => {
                if (l === locale) onOpenChange(false)
                else changeLocale(l)
              }}
            >
              <span className="flex min-w-0 flex-1 flex-col">
                <span lang={l} className="truncate font-medium">
                  {LOCALE_NAMES[l]}
                </span>
                {l !== "en" && (
                  <span className="truncate text-xs text-muted-foreground">
                    {LOCALE_ENGLISH_NAMES[l]}
                  </span>
                )}
              </span>
              {l === locale && (
                <Check aria-hidden="true" className="size-4 text-primary" />
              )}
            </CommandItem>
          ))}
        </CommandList>
      </Command>
    </CommandDialog>
  )
}
