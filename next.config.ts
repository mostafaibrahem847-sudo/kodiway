import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  devIndicators: false,
  // Fully static, client-only site: everything is prerendered at build time.
  output: "export",
  // `/en/`, `/ar/`, … serve cleanly from any static host (and `npm start`).
  trailingSlash: true,
  images: {
    // `next export` cannot use the Image Optimization API.
    unoptimized: true,
  },
};

export default withNextIntl(nextConfig);
