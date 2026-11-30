import { login } from "@workspace/auth"
import { clearAll as clearAssistantChats } from "@workspace/blocks/assistant-store"

import { clearAllDrafts, clearLegacyDrafts } from "./draft"
import { clearStoredFiles } from "./file-store"
import { clearAccountStorage, currentOwner } from "./storage"

export { currentOwner } from "./storage"

const OWNER = "drafts:owner"

/** Drafts, staged files, chats and account storage this browser holds for the signed-in account. */
export function clearAccountData() {
  clearAssistantChats()
  clearAllDrafts()
  clearLegacyDrafts()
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

/**
 * Signs in through the API. A session started here never continues one from the old app, so any
 * draft that app left belongs to someone else.
 */
export async function startSession(...args: Parameters<typeof login>) {
  const user = await login(...args)
  clearLegacyDrafts()
  return user
}
