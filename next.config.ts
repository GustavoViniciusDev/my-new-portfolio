import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  // Concepts built as standalone static sites live in public/sites/<slug>/ and are served at /conceitos/<slug>.
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/conceitos/solum", destination: "/sites/solum/index.html" },
        { source: "/conceitos/alva", destination: "/sites/alva/index.html" },
      ],
      afterFiles: [],
      fallback: [],
    }
  },
};

export default nextConfig;
