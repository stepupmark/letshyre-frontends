import { configureConsent } from "@workspace/analytics"

import { env } from "./env"

/** Whether visitors are asked about cookies; only production does. */
export const asksConsent = env.VITE_ENV === "production"

configureConsent({ cookieDomain: env.VITE_COOKIE_DOMAIN })
