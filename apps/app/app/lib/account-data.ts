import { clearAll as clearAssistantChats } from "@workspace/blocks/assistant-store"

import { clearAllDrafts } from "./draft"
import { clearStoredFiles } from "./file-store"
import { clearAccountStorage, currentOwner } from "./storage"

export { currentOwner } from "./storage"

const OWNER = "drafts:owner"

/** Drafts, staged files, chats and account storage this browser holds for the signed-in account. */
export function clearAccountData() {
  clearAssistantChats()
  clearAllDrafts()
  clearStoredFiles()
  clearAccountStorage()
  try {
    localStorage.removeItem(OWNER)
  } catch {
    /* empty */
  }
}

/** Drops what another account left behind, then marks the rest as this account's. */
export function claimAccountData() {
  const owner = currentOwner()
  if (!owner) return
  try {
    const previous = localStorage.getItem(OWNER)
    if (previous && previous !== owner) clearAccountData()
    localStorage.setItem(OWNER, owner)
  } catch {
    /* without storage there are no drafts to protect */
  }
}
