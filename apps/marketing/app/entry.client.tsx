import { startTransition, StrictMode } from "react"
import { hydrateRoot } from "react-dom/client"
import { HydratedRouter } from "react-router/dom"
import { reloadOnStaleChunk } from "@workspace/blocks/stale-chunks"

import { hydrateAsNotFound } from "./lib/not-found-url"

reloadOnStaleChunk()
hydrateAsNotFound()

// The page is prerendered, so let the browser paint it before hydration takes
// the main thread. Otherwise first paint waits for every module to run.
requestAnimationFrame(() => {
  setTimeout(() => {
    startTransition(() => {
      hydrateRoot(
        document,
        <StrictMode>
          <HydratedRouter />
        </StrictMode>
      )
    })
  })
})
