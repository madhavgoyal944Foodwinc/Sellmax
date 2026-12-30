/** @type {import('next').NextConfig} */
const isProd = process.env.NODE_ENV === 'production';

// Cashfree sandbox URLs only needed in dev
const cashfreeConnectSrc = isProd
  ? 'https://api.cashfree.com'
  : 'https://api.cashfree.com https://sandbox.cashfree.com';

const cashfreeFrameSrc = isProd
  ? 'https://www.cashfree.com https://payments.cashfree.com'
  : 'https://www.cashfree.com https://payments.cashfree.com https://sandbox.cashfree.com';

const securityHeaders = [
  { key: 'X-DNS-Prefetch-Control',   value: 'on' },
  { key: 'X-Frame-Options',          value: 'SAMEORIGIN' },
  { key: 'X-Content-Type-Options',   value: 'nosniff' },
  { key: 'Referrer-Policy',          value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy',       value: 'camera=(), microphone=(), geolocation=()' },
  // Only enforce HSTS in production — dev runs over HTTP
  ...(isProd ? [{
    key:   'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload',
  }] : []),
  {
    key:   'Content-Security-Policy',
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://connect.facebook.net https://www.googletagmanager.com https://cdnjs.cloudflare.com",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' data: https://fonts.gstatic.com",
      "img-src 'self' data: blob: https://res.cloudinary.com https://lh3.googleusercontent.com https://images.unsplash.com",
      `connect-src 'self' https://graph.facebook.com ${cashfreeConnectSrc}`,
      `frame-src 'self' ${cashfreeFrameSrc}`,
      "worker-src 'self' blob:",
    ].join('; '),
  },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'res.cloudinary.com' },
      { protocol: 'https', hostname: 'lh3.googleusercontent.com' },
      { protocol: 'https', hostname: 'images.unsplash.com' },
    ],
  },
  experimental: {
    serverComponentsExternalPackages: ['@prisma/client', 'bcryptjs'],
  },
  // Silence noisy but harmless Prisma peer-dep warning
  webpack(config) {
    config.resolve.alias = {
      ...config.resolve.alias,
    };
    return config;
  },
  async headers() {
    return [
      {
        source:  '/(.*)',
        headers: securityHeaders,
      },
      // Prevent caching of auth pages
      {
        source:  '/(login|register|onboarding)(.*)',
        headers: [{ key: 'Cache-Control', value: 'no-store' }],
      },
    ];
  },
  async redirects() {
    return [
      // Canonical redirect: www → non-www
      {
        source:      '/:path*',
        has:         [{ type: 'host', value: 'www.growthmark.in' }],
        destination: 'https://growthmark.in/:path*',
        permanent:   true,
      },
    ];
  },
};

module.exports = nextConfig;
