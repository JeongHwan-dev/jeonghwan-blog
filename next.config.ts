import withBundleAnalyzer from '@next/bundle-analyzer';

import { OPTIMIZABLE_IMAGE_HOSTNAMES } from './src/shared/constants/image';

import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  headers: async () => [
    {
      headers: [
        {
          key: 'Cache-Control',
          value: 'no-cache, no-store, must-revalidate',
        },
        {
          key: 'Content-Type',
          value: 'application/javascript; charset=utf-8',
        },
      ],
      source: '/sw.js',
    },
  ],
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 2678400,
    qualities: [75, 85],
    remotePatterns: OPTIMIZABLE_IMAGE_HOSTNAMES.map((hostname) => ({
      hostname,
    })),
  },
  redirects: async () => [
    {
      destination: '/tags',
      has: [
        {
          key: 'tag',
          type: 'query',
          value: '(?<tag>.+)',
        },
      ],
      permanent: true,
      source: '/',
    },
  ],
  reactCompiler: true,
  staticPageGenerationTimeout: 600,
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
      },
      '*.svg': {
        as: '*.js',
        loaders: [
          {
            loader: '@svgr/webpack',
            options: {
              svgoConfig: {
                plugins: [
                  {
                    name: 'preset-default',
                    params: {
                      overrides: {
                        removeViewBox: false,
                      },
                    },
                  },
                ],
              },
            },
          },
        ],
      },
    },
  },
};

const bundleAnalyzer = withBundleAnalyzer({
  enabled: process.env.ANALYZE === 'true',
});

export default bundleAnalyzer(nextConfig);
