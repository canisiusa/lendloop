import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["app/**", "features/**", "shared/**"],
    rules: {
      "no-restricted-imports": ["error", {
        patterns: [{ regex: "^@/features/[^/]+/", message: "Import from the feature's index: @/features/<name>." }],
      }],
    },
  },
  {
    files: ["features/**", "shared/**"],
    rules: {
      "no-restricted-imports": ["error", {
        patterns: [
          { regex: "^@/(features|app)(/|$)", message: "Features and shared code stay independent. Combine features in app/." },
          { regex: "^\\.\\./\\.\\./", message: "Use @/shared for shared code. Features never import each other." },
        ],
      }],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
