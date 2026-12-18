import { fileURLToPath } from "node:url"
import { reactRouterApp } from "@workspace/eslint-config/react-router-app"

export default [
  ...reactRouterApp({
    tsconfigRootDir: import.meta.dirname,
    tailwindEntryPoint: fileURLToPath(
      new URL("app/styles/app.css", import.meta.url)
    ),
  }),
  {
    files: ["app/**/*.{ts,tsx}"],
    ignores: ["app/features/*/{services,queries}/**"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector:
            "NewExpression[callee.object.name='Intl'][callee.property.name=/^(NumberFormat|DateTimeFormat|RelativeTimeFormat|ListFormat)$/]",
          message:
            "Use numberFormat, dateTimeFormat, relativeTimeFormat or listFormat from @workspace/i18n, which share one locale map.",
        },
      ],
    },
  },
  {
    files: ["**/*.cjs"],
    rules: { "@typescript-eslint/no-require-imports": "off" },
  },
]
