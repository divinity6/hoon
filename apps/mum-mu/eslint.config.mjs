import nextConfig from "eslint-config-next";
import prettierPlugin from "eslint-plugin-prettier";
import prettierConfig from "eslint-config-prettier";
import baseConfig from "@hoon/config/eslint";

export default [
  ...nextConfig,
  {
    plugins: { prettier: prettierPlugin },
    rules: {
      ...prettierConfig.rules,
      ...baseConfig.rules,
    },
  },
  {
    ignores: ["node_modules/", ".next/**"],
  },
];
