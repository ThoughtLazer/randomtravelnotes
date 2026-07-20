import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static HTML export, deployed as static content to Azure Static Web Apps.
  output: "export",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  distDir: "out",
};

export default nextConfig;
