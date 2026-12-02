/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  async headers() {
    // The private dashboard reads the public post list.
    return [{ source: '/blog.json', headers: [{ key: 'Access-Control-Allow-Origin', value: '*' }] }];
  },
  async redirects() {
    return [
      {
        source: '/services/seo-services',
        destination: '/services/seo-optimization',
        permanent: true,
      },
    ];
  },
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
};

module.exports = nextConfig;
