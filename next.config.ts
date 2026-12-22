import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  productionBrowserSourceMaps: false,
  // The floating dev badge covers the wardrobe in screenshots and previews.
  devIndicators: false,
  // Dev-server previews are served from a different origin than localhost.
  // Without this, Next 16 refuses to serve client chunks and nothing hydrates.
  allowedDevOrigins: ['127.0.0.1', 'localhost', '*.e2b.app'],
};

export default nextConfig;
