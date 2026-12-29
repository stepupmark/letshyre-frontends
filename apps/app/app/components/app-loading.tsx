import { Logo } from "@workspace/blocks/logo"

/** The same centred logo from the first paint until the account loads, so nothing blinks between. */
export function AppLoading() {
  return (
    <div aria-busy="true" className="grid min-h-svh place-items-center">
      <Logo label="" className="h-8" />
    </div>
  )
}
