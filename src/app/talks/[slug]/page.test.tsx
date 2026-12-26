import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vite-plus/test';

import TalkDetailPage, { generateMetadata, generateStaticParams } from './page';

vi.mock('@/domains/author/constants', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/domains/author/constants')>()),
  TALK_LIST: [
    {
      date: '2025-02-01',
      description: '영상이 있는 발표 설명',
      event: '콘퍼런스',
      retrospectiveSlug: 'retrospective',
      slug: 'with-video',
      title: '영상이 있는 발표',
      videoId: 'video-id',
    },
    {
      date: '2025-01-01',
      description: '영상이 없는 발표 설명',
      event: '밋업',
      slug: 'without-video',
      title: '영상이 없는 발표',
    },
  ],
}));

const createProps = (slug: string) => ({
  params: Promise.resolve({
    slug,
  }),
});

describe('TalkDetailPage', () => {
  it('발표마다 정적 페이지를 만들어요', () => {
    expect(generateStaticParams()).toEqual([
      {
        slug: 'with-video',
      },
      {
        slug: 'without-video',
      },
    ]);
  });

  it('자기 주소를 canonical로 쓰고 영상 썸네일을 공유 이미지로 써요', async () => {
    const thumbnailUrl = 'https://i.ytimg.com/vi/video-id/maxresdefault.jpg';

    expect(await generateMetadata(createProps('with-video'))).toMatchObject({
      alternates: {
        canonical: '/talks/with-video',
      },
      openGraph: {
        images: [
          {
            url: thumbnailUrl,
          },
        ],
      },
      twitter: {
        card: 'summary_large_image',
        images: [thumbnailUrl],
      },
    });
  });

  it('썸네일이 없으면 공유 이미지를 빼고 작은 카드를 써요', async () => {
    const { openGraph, twitter } = await generateMetadata(createProps('without-video'));

    expect(openGraph?.images).toBeUndefined();

    expect(twitter).toEqual({
      card: 'summary',
      images: undefined,
    });
  });

  it('영상이 있으면 플레이어, YouTube 링크, 회고 링크를 보여줘요', async () => {
    render(await TalkDetailPage(createProps('with-video')));

    expect(
      screen.getByRole('button', {
        name: '영상이 있는 발표 영상 재생',
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('link', {
        name: 'YouTube에서 보기',
      }),
    ).toHaveAttribute('href', 'https://www.youtube.com/watch?v=video-id');

    expect(
      screen.getByRole('link', {
        name: '발표 회고 읽기',
      }),
    ).toHaveAttribute('href', '/articles/retrospective');
  });

  it('영상이 없으면 준비 중이라고 알리고 다른 발표만 이어서 보여줘요', async () => {
    render(await TalkDetailPage(createProps('without-video')));

    expect(screen.getByText('발표 영상은 준비 중이에요')).toBeInTheDocument();

    expect(
      screen.queryByRole('link', {
        name: 'YouTube에서 보기',
      }),
    ).toBeNull();

    expect(
      screen
        .getAllByRole('link')
        .map((link) => link.getAttribute('href'))
        .filter((href) => href?.startsWith('/talks/')),
    ).toEqual(['/talks/with-video']);
  });

  it('없는 발표는 404로 처리하고 제목에서 찾지 못했다고 알려줘요', async () => {
    expect((await generateMetadata(createProps('unknown'))).title).toBe('페이지를 찾지 못했어요');

    await expect(TalkDetailPage(createProps('unknown'))).rejects.toMatchObject({
      digest: 'NEXT_HTTP_ERROR_FALLBACK;404',
    });
  });
});
