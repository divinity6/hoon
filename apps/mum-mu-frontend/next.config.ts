import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@hoon/ui", "@hoon/utils", "@hoon/aws"],
  output: "standalone", // 빌드시 실행에 필요한 파일만 .next/standalone 해서 용량이 작음
};

export default nextConfig;
