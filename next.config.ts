import type { NextConfig } from "next";

const previewHost = process.env.SPICE_PREVIEW_HOST;

const nextConfig: NextConfig = {
  trailingSlash: true,
  devIndicators: false,
  ...(previewHost ? { allowedDevOrigins: [previewHost] } : {}),
};

export default nextConfig;
