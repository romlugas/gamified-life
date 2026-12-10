import js from "@eslint/js";
import tseslint from "typescript-eslint";
import nextVitals from "eslint-config-next/core-web-vitals";

export default [
  { ignores: ["**/.next/**", "**/coverage/**", "**/node_modules/**", "**/next-env.d.ts", "**/public/decoders/**"] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...nextVitals,
  { settings: { next: { rootDir: "apps/web" } } },
];
