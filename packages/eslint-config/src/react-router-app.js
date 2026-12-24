import boundaries from "eslint-plugin-boundaries"
import { defineConfig } from "eslint/config"
import { react } from "./react.js"

const ROUTE_EXPORTS = [
  "meta",
  "links",
  "headers",
  "handle",
  "loader",
  "clientLoader",
  "action",
  "clientAction",
  "middleware",
  "clientMiddleware",
  "shouldRevalidate",
  "ErrorBoundary",
  "HydrateFallback",
  "Layout",
]

const SHARED = ["components", "hooks", "lib"]

const policies = [
  {
    from: { element: { type: "route" } },
    allow: [
      {
        to: {
          element: { type: "feature", fileInternalPath: "index.{ts,tsx}" },
        },
      },
      { to: { element: { types: { anyOf: ["layout", "shared"] } } } },
    ],
  },
  {
    from: { element: { type: "layout" } },
    allow: [
      {
        to: {
          element: { type: "feature", fileInternalPath: "index.{ts,tsx}" },
        },
      },
      { to: { element: { types: { anyOf: ["layout", "shared"] } } } },
    ],
  },
  {
    from: { element: { type: "feature" } },
    allow: [
      {
        to: {
          element: {
            type: "feature",
            captured: { feature: "{{ from.captured.feature }}" },
          },
        },
      },
      { to: { element: { type: "shared" } } },
    ],
  },
  {
    from: { element: { type: "shared" } },
    allow: { to: { element: { type: "shared" } } },
  },
]

/** @param {{ tsconfigRootDir?: string, tailwindEntryPoint?: string }} [options] */
export function reactRouterApp(options = {}) {
  return defineConfig(
    react(options),
    {
      files: ["app/**/*.{ts,tsx}"],
      plugins: { boundaries },
      settings: {
        "import/resolver": {
          typescript: {
            alwaysTryTypes: true,
            project: options.tsconfigRootDir,
          },
        },
        "boundaries/root-path": options.tsconfigRootDir,
        "boundaries/include": ["app/**/*"],
        "boundaries/elements": [
          { type: "route", pattern: "app/routes" },
          { type: "layout", pattern: "app/layouts" },
          { type: "feature", pattern: "app/features/*", capture: ["feature"] },
          ...SHARED.map((dir) => ({ type: "shared", pattern: `app/${dir}` })),
        ],
      },
      rules: {
        "boundaries/dependencies": ["error", { default: "disallow", policies }],
        // loaders throw data() and Response for 404s
        "@typescript-eslint/only-throw-error": [
          "error",
          {
            allow: [
              { from: "lib", name: "Response" },
              {
                from: "package",
                package: "react-router",
                name: "DataWithResponseInit",
              },
            ],
          },
        ],
        // its replacement needs React 19.3, and the catalog holds React on 19.2
        "@typescript-eslint/no-deprecated": [
          "error",
          { allow: ["viewTransition"] },
        ],
        "react-refresh/only-export-components": [
          "error",
          { allowConstantExport: true, allowExportNames: ROUTE_EXPORTS },
        ],
      },
    },
    {
      files: ["app/features/*/{services,queries}/**/*.ts"],
      rules: {
        "no-restricted-syntax": [
          "error",
          {
            selector:
              "CallExpression[callee.property.name='parse']:not([callee.object.name=/^(JSON|Date)$/])",
            message:
              "Read responses with parseWith(schema, json) from @workspace/api, so a mismatch is a ResponseShapeError.",
          },
        ],
      },
    }
  )
}
