import { PROFILE } from './profile';

import type { Metadata, Viewport } from 'next';

export const BLOG = {
  description:
    '웹 개발 지식과 실무 경험을 나누는 기술 블로그입니다. 개발 과정에서 얻은 인사이트와 최신 웹 기술 트렌드 등을 공유합니다.',
  title: `Jeonghwan's Blog`,
} as const;

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? '';

if (!URL.canParse(SITE_URL)) {
  throw new Error(`NEXT_PUBLIC_SITE_URL이 올바른 URL이 아니에요: "${SITE_URL}"`);
}

const FEED_ALTERNATE_TYPES = {
  'application/rss+xml': '/feed.xml',
} as const;

const DEFAULT_OPEN_GRAPH = {
  description: BLOG.description,
  images: [
    {
      alt: BLOG.title,
      height: 630,
      url: '/images/img-default-og.png',
      width: 1200,
    },
  ],
  title: BLOG.title,
  type: 'website',
} satisfies Metadata['openGraph'];

export const metadata: Metadata = {
  alternates: {
    types: FEED_ALTERNATE_TYPES,
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: BLOG.title,
  },
  authors: [
    {
      name: PROFILE.koreanName,
      url: PROFILE.linkedInUrl,
    },
  ],
  creator: PROFILE.koreanName,
  description: BLOG.description,
  formatDetection: {
    address: false,
    email: false,
    telephone: false,
  },
  icons: {
    apple: '/apple-touch-icon.png',
    icon: '/favicon.ico',
  },
  keywords: [
    '개발 블로그',
    '프론트엔드',
    '개발자',
    '웹 개발',
    'Tech Blog',
    'Frontend',
    'Developer',
    'Web Development',
  ],
  metadataBase: new URL(SITE_URL),
  openGraph: DEFAULT_OPEN_GRAPH,
  publisher: PROFILE.koreanName,
  title: {
    default: BLOG.title,
    template: `%s | ${BLOG.title}`,
  },
};

interface CreatePageMetadataParams {
  description?: string;
  path: string;
  title?: string;
}

/**
 * 페이지별 메타데이터를 만듭니다
 * @param params 페이지 정보
 * @param params.description 페이지 설명 (기본값 블로그 설명)
 * @param params.path 페이지 경로, canonical과 Open Graph url로 사용
 * @param params.title 페이지 제목, 없으면 metadata의 title은 넣지 않고 Open Graph 제목만 블로그 제목으로 대체
 * @returns canonical, 피드 링크, Open Graph를 담은 Next.js Metadata
 */
export const createPageMetadata = ({
  description = BLOG.description,
  path,
  title,
}: CreatePageMetadataParams): Metadata => ({
  alternates: {
    canonical: path,
    types: FEED_ALTERNATE_TYPES,
  },
  description,
  openGraph: {
    ...DEFAULT_OPEN_GRAPH,
    description,
    title: title ?? BLOG.title,
    url: path,
  },
  ...(title !== undefined && {
    title,
  }),
});

export const viewport: Viewport = {
  themeColor: [
    {
      color: '#ffffff',
      media: '(prefers-color-scheme: light)',
    },
    {
      color: '#17171c',
      media: '(prefers-color-scheme: dark)',
    },
  ],
};
