import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@kc/scoring'],
  images: {
    remotePatterns: [{ protocol: 'https', hostname: 'upload.wikimedia.org', pathname: '/wikipedia/commons/**' }],
  },
  poweredByHeader: false,
};

export default nextConfig;
