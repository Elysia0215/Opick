import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // DB에 등록된 맛 사진 주소의 도메인과 경로만 허용한다
    remotePatterns: [
      {
        protocol: "https",
        hostname: "www.baskinrobbins.co.kr",
        port: "",
        pathname: "/upload/**",
      },
    ],
  },
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: false, // true → false (수업 kant-member 와 같게)
  partialPrefetching: false, // true → false
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
