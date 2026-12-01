import { useState } from "react"
import { safeUrl } from "@workspace/api"
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@workspace/ui/components/avatar"

import { DocumentViewerDialog } from "@/components/document-viewer"
import { initials } from "@/lib/format"

export function CandidatePhoto({
  name,
  url,
}: {
  name: string | null | undefined
  url: string | null | undefined
}) {
  const [viewing, setViewing] = useState<number | null>(null)
  const photo = safeUrl(url)
  const avatar = (
    <Avatar className="size-28 rounded-lg after:rounded-lg">
      <AvatarImage
        src={photo ?? undefined}
        alt=""
        className="rounded-lg object-contain"
      />
      <AvatarFallback className="rounded-lg text-2xl text-foreground">
        {initials(name)}
      </AvatarFallback>
    </Avatar>
  )
  if (!photo) return avatar

  return (
    <>
      <button
        type="button"
        aria-label="View photo"
        className="cursor-zoom-in rounded-lg outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        onClick={() => {
          setViewing(0)
        }}
      >
        {avatar}
      </button>
      <DocumentViewerDialog
        title="Profile photo"
        documents={[{ label: "Profile photo", url: photo }]}
        index={viewing}
        onIndexChange={setViewing}
      />
    </>
  )
}
