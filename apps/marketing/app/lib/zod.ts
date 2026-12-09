import { z } from "zod"

// zod's fast path probes new Function(), which the CSP reports; code that parses in the browser
// imports z from here
z.config({ jitless: true })

export { z }
