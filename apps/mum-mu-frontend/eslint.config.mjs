import nextConfig from "eslint-config-next";
import prettierPlugin from "eslint-plugin-prettier";
import prettierConfig from "eslint-config-prettier";
import baseConfig from "@hoon/config/eslint";

// error 레벨 규칙은 같은 config 객체에 플러그인 정의가 필요 —
// eslint-config-next가 등록한 인스턴스를 재사용해 플러그인 재정의 충돌 방지
const tsPlugin = nextConfig.map((config) => config.plugins?.["@typescript-eslint"]).find(Boolean);

const eslintConfig = [
  ...nextConfig,
  {
    plugins: { prettier: prettierPlugin, "@typescript-eslint": tsPlugin },
    rules: {
      ...prettierConfig.rules,
      ...baseConfig.rules,
    },
  },
  {
    ignores: ["node_modules/", ".next/**"],
  },
];

export default eslintConfig;
