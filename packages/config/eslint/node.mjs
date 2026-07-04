import js from "@eslint/js";
import globals from "globals";
import prettierPlugin from "eslint-plugin-prettier";
import prettierConfig from "eslint-config-prettier";

/**
 * Node.js CJS 코드용 flat config (apps/mum-mu-cdn Lambda@Edge 등)
 * 워크스페이스 밖 디렉토리에서는 패키지명 대신 상대경로로 import할 것
 * 예) import nodeConfig from "../../packages/config/eslint/node.mjs";
 */
export default [
  js.configs.recommended,
  {
    // CJS는 *.js에만 적용 — *.mjs(예: eslint.config.mjs 자신)는 ESM으로 파싱
    files: ["**/*.js", "**/*.cjs"],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: "commonjs",
      globals: {
        ...globals.node,
      },
    },
    plugins: {
      prettier: prettierPlugin,
    },
    rules: {
      ...prettierConfig.rules,
      "prettier/prettier": "error",
    },
  },
  {
    ignores: ["**/node_modules/**"],
  },
];
