/** @type {import('next').NextConfig} */
const isDev = process.env.NODE_ENV !== 'production';

const nextConfig = {
  output: 'standalone',
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    // In dev we bypass the optimizer because corporate TLS interception
    // can break the HTTPS fetch to remote hosts (Unsplash, CDN, …).
    // In production the optimizer runs normally with cached transforms.
    unoptimized: isDev,
    remotePatterns: [
      { protocol: 'https', hostname: 'media.autotraderx.ae' },
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'cdn.autotraderx.ae' },
      { protocol: 'http',  hostname: 'localhost' },
    ],
  },
  experimental: {
    optimizePackageImports: ['lucide-react', 'recharts'],
  },
};
module.exports = nextConfig;

