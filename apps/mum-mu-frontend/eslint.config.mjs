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
      // 레이어 경계 강제: 이름 대신 lint가 소속 오용을 차단한다 (conventions.md 함수/컴포넌트 구조 규칙 참고)
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              regex: "(^|/)features/[^/]+/.",
              message:
                "features는 index.ts(barrel)를 통해서만 import하세요. 예) @/features/timeline",
            },
            {
              // 라우트 비공개 폴더(_components, _constants 등 `_` 접두사)는 밖에서 import 금지.
              // 접두사 하나로 모든 역할 폴더·새 라우트를 자동 포함 — 패턴 수정 불필요.
              // 자기 라우트 안에서는 상대경로(./_components/ 또는 형제 ../_constants/)로 import
              regex: "(^|/)app/.+/_",
              message:
                "라우트 비공개 폴더(_*)는 해당 라우트 밖에서 import할 수 없습니다. 자기 라우트는 ./_폴더/ 상대경로를 쓰고, 공유가 필요하면 features로 승격하세요.",
            },
            {
              // ../다른라우트/_폴더 상향 우회 차단 (형제 비공개 폴더 ../_폴더 는 허용)
              regex: "^\\.\\./(?!_).+/_",
              message:
                "상대경로로 다른 라우트의 비공개 폴더(_*)에 접근할 수 없습니다. 공유가 필요하면 features로 승격하세요.",
            },
            {
              // ../ 2단 이상 올라가 비공개 폴더에 접근하는 우회 차단
              regex: "^(\\.\\./){2,}.*/_",
              message:
                "상위 라우트의 비공개 폴더(_*)에 접근할 수 없습니다. 공유가 필요하면 features로 승격하세요.",
            },
            {
              // ./하위라우트/_폴더 하향 접근 차단 (자기 라우트의 ./_폴더/ 는 허용)
              regex: "^\\./.+/_",
              message:
                "상대경로로 하위 경로의 비공개 폴더(_*)에 접근할 수 없습니다. 공유가 필요하면 features로 승격하세요.",
            },
          ],
        },
      ],
    },
  },
  {
    ignores: ["node_modules/", ".next/**"],
  },
];

export default eslintConfig;
