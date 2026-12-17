import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // this folder is the project root (ignore lockfiles in parent folders)
  turbopack: { root: process.cwd() },
  // dev only: Keystatic's GitHub mode sends you to 127.0.0.1 (GitHub's sign-in callback needs it)
  allowedDevOrigins: ['127.0.0.1'],
  // project screenshots uploaded in Keystatic (public/img/projects); nothing else is run through the optimizer
  images: { localPatterns: [{ pathname: '/img/projects/**', search: '' }], qualities: [75] },
  // the old "Cloud & Hosting" topic became the Toolkit page
  async redirects() {
    return [{ source: '/cloud', destination: '/toolkit', permanent: true }];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        ],
      },
    ];
  },
};

export default nextConfig;
