import { useTranslation } from "@workspace/i18n/react"
import { Toaster } from "@workspace/ui/components/sonner"

// sonner's own stylesheet is unlayered, so overriding it needs important utilities
export default function AppToaster() {
  const { t } = useTranslation("common")
  return (
    <Toaster
      position="top-center"
      visibleToasts={3}
      toastOptions={{ closeButtonAriaLabel: t("toast.close") }}
      containerAriaLabel={t("toast.region")}
      className="**:data-close-button:static! **:data-close-button:order-last! **:data-close-button:size-6! **:data-close-button:shrink-0 **:data-close-button:transform-none! **:data-close-button:rounded-md! **:data-close-button:border-0! **:data-close-button:bg-transparent! **:data-close-button:text-muted-foreground! **:data-close-button:hover:bg-muted! **:data-close-button:hover:text-foreground! **:data-description:text-muted-foreground! **:data-icon:mt-0.5 **:data-sonner-toast:items-start! **:data-sonner-toast:font-sans **:data-sonner-toast:text-sm! **:data-sonner-toast:shadow-none! **:data-sonner-toast:focus-visible:ring-2 **:data-sonner-toast:focus-visible:ring-ring **:data-[type=error]:*:data-icon:text-destructive **:data-[type=success]:*:data-icon:text-success **:data-[type=warning]:*:data-icon:text-warning"
    />
  )
}
