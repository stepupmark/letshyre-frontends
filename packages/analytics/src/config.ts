export interface ConsentConfig {
  /** Shared by the marketing site and the app, e.g. `.letshyre.ai`. Omit on localhost. */
  cookieDomain?: string
}

let config: ConsentConfig = {}

export function configureConsent(next: ConsentConfig) {
  config = next
}

export const getConfig = (): Readonly<ConsentConfig> => config
