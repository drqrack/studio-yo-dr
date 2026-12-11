import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "*.supabase.co" },
      { protocol: "https", hostname: "img.youtube.com" },
      { protocol: "https", hostname: "i.ytimg.com" },
    ],
  },
  // @react-pdf/renderer ships a browser build that Next tries to bundle on the
  // server; keep it external so SSR uses the Node build.
  serverExternalPackages: ["@react-pdf/renderer"],
};

export default nextConfig;
