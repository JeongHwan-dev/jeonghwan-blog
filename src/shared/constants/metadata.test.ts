// @vitest-environment node
import { afterEach, beforeEach, expect, it, vi } from 'vite-plus/test';

beforeEach(() => {
  vi.resetModules();
});

afterEach(() => {
  vi.unstubAllEnvs();
});

it('사이트 주소를 메타데이터의 기준 주소로 써요', async () => {
  const { metadata } = await import('./metadata');

  expect(metadata.metadataBase).toEqual(new URL('https://blog.example.com'));
});

it('기본 메타데이터는 대표 주소를 정하지 않아요', async () => {
  const { metadata } = await import('./metadata');

  expect(metadata.alternates?.canonical).toBeUndefined();
  expect(metadata.openGraph?.url).toBeUndefined();
});

it('페이지 경로 하나로 canonical과 og:url을 같이 만들어요', async () => {
  const { createPageMetadata } = await import('./metadata');

  expect(
    createPageMetadata({
      description: '설명',
      path: '/talks',
      title: 'Talks',
    }),
  ).toMatchObject({
    alternates: {
      canonical: '/talks',
      types: {
        'application/rss+xml': '/feed.xml',
      },
    },
    description: '설명',
    openGraph: {
      description: '설명',
      images: [
        {
          url: '/images/img-default-og.png',
        },
      ],
      title: 'Talks',
      url: '/talks',
    },
    title: 'Talks',
  });
});

it('제목과 설명이 없으면 블로그 기본값을 쓰고 제목은 루트 설정을 따라요', async () => {
  const { BLOG, createPageMetadata } = await import('./metadata');

  const pageMetadata = createPageMetadata({
    path: '/',
  });

  expect(pageMetadata).not.toHaveProperty('title');

  expect(pageMetadata).toMatchObject({
    description: BLOG.description,
    openGraph: {
      title: BLOG.title,
      url: '/',
    },
  });
});

it.each([undefined, 'blog.example.com'])('사이트 주소가 %s이면 오류를 던져요', async (siteUrl) => {
  vi.stubEnv('NEXT_PUBLIC_SITE_URL', siteUrl);

  await expect(import('./metadata')).rejects.toThrow(
    'NEXT_PUBLIC_SITE_URL이 올바른 URL이 아니에요',
  );
});
