import { BLOG } from '@/shared/constants';

import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    background_color: '#ffffff',
    description: BLOG.description,
    display: 'standalone',
    id: '/',
    icons: [
      {
        sizes: '192x192',
        src: '/icons/icon-192.png',
        type: 'image/png',
      },
      {
        sizes: '512x512',
        src: '/icons/icon-512.png',
        type: 'image/png',
      },
      {
        purpose: 'maskable',
        sizes: '512x512',
        src: '/icons/icon-maskable-512.png',
        type: 'image/png',
      },
    ],
    lang: 'ko',
    name: BLOG.title,
    scope: '/',
    short_name: 'Jeonghwan',
    start_url: '/',
    theme_color: '#ffffff',
  };
}
