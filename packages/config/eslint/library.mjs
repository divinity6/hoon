import tseslint from "typescript-eslint";
import prettierPlugin from "eslint-plugin-prettier";
import prettierConfig from "eslint-config-prettier";
import jsdoc from "eslint-plugin-jsdoc";

/**
 * 공유 TS 라이브러리 패키지용 flat config (@hoon/ui, @hoon/utils, @hoon/aws)
 * - typescript-eslint recommended + prettier
 * - `any` 사용 금지 (CLAUDE.md 코드 작성 규칙)
 * - export 함수 JSDoc 필수 (conventions.md 주석 규칙)
 */
export default tseslint.config(
  ...tseslint.configs.recommended,
  {
    plugins: {
      prettier: prettierPlugin,
      jsdoc,
    },
    settings: {
      jsdoc: {
        mode: "typescript",
      },
    },
    rules: {
      ...prettierConfig.rules,
      "prettier/prettier": "error",
      "@typescript-eslint/no-explicit-any": "error",
      "jsdoc/require-jsdoc": [
        "error",
        {
          publicOnly: true,
          require: {
            FunctionDeclaration: true,
            FunctionExpression: true,
            ArrowFunctionExpression: true,
          },
        },
      ],
      "jsdoc/require-param": "error",
      "jsdoc/require-returns": "error",
    },
  },
  {
    ignores: ["dist/**", "node_modules/**"],
  },
);
