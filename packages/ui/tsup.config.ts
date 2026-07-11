import { defineConfig } from "tsup";

export default defineConfig((options) => ({
  entry: ["src/index.ts"],
  format: ["cjs", "esm"],
  dts: true,
  // watch 모드에서 clean하면 소비 패키지의 dts 빌드가 사라진 dist를 읽어 실패한다 (시작 race)
  clean: !options.watch,
  sourcemap: true,
  external: ["react", "react-dom"],
}));
