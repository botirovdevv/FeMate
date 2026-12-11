import type { NextConfig } from 'next';

// Static export: every page is plain HTML on the CDN, no server code.
const config: NextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
};

export default config;
