import type { NextConfig } from "next";

const SERVICE_REDIRECTS: Array<{ source: string; destination: string }> = [
  ...[
    ['it-staffing', 'it-recruitment-services'],
    ['executive-search', 'executive-recruitment-services'],
    ['contract-staffing', 'contract-recruitment-services'],
    ['permanent-hiring', 'permanent-recruitment-services'],
    ['on-site-recruitment', 'onsite-recruitment-services'],
    ['managed-services', 'managed-recruitment-services'],
  ].flatMap(([oldSlug, newSlug]) => [
    { source: `/services/${oldSlug}`, destination: `/services/${newSlug}` },
    { source: `/services/${oldSlug}-services`, destination: `/services/${newSlug}` },
  ]),
  { source: '/services/temporary-recruitment', destination: '/services/temporary-recruitment-services' },
  { source: '/services/temporary-staffing-services', destination: '/services/temporary-recruitment-services' },
  { source: '/services/remote-hiring', destination: '/services/remote-hiring-services' },
];

const nextConfig: NextConfig = {
  output: "standalone",
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'mediahub-backend-docker-hgh6hzgacraqbhb2.southindia-01.azurewebsites.net',
        pathname: '/**',
      },
    ],
    unoptimized: true,
  },
  cacheComponents: true,
  experimental: {
    instantNavigationDevToolsToggle: true,
  },
  async redirects() {
    return [
      ...SERVICE_REDIRECTS.map((rule) => ({
        ...rule,
        permanent: true,
      })),
      // Individual job and location pages were removed; send old links to the listing pages
      {
        source: '/jobs/:path+',
        destination: '/jobs',
        permanent: true,
      },
      {
        source: '/locations/:path*',
        destination: '/contact',
        permanent: true,
      },
      {
        source: "/insights-knowledge/:path*",
        destination: "/insights/:path*",
        permanent: true,
      },
      {
        source: '/:path*',
        has: [
          {
            type: 'host',
            value: 'www.chalkyinfo.com',
          },
        ],
        destination: 'https://chalkyinfo.com/:path*',
        permanent: true,
      },
    ];
  },
  async rewrites() {
    const backendUrl = (process.env.NEXT_PUBLIC_API_URL || 'https://mediahub-backend-docker-hgh6hzgacraqbhb2.southindia-01.azurewebsites.net').replace(/\/$/, '');
    return [
      {
        source: '/api/insights-proxy/api/:path*',
        destination: `${backendUrl}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
