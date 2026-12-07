import type { NextConfig } from "next";

const previewHost = process.env.SPICE_PREVIEW_HOST;

const nextConfig: NextConfig = {
  trailingSlash: true,
  devIndicators: false,
  serverExternalPackages: ["pdfkit"],
  ...(previewHost ? { allowedDevOrigins: [previewHost] } : {}),
};

export default nextConfig;
