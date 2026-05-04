import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // 国内部署：关闭遥测，减少外部请求
  reactStrictMode: true,
};

export default nextConfig;
