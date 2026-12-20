import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { ImageResponse } from 'next/og';

import { getPublishedArticleList } from '@/domains/article/services';
import { BLOG } from '@/shared/constants';

interface ArticleOpenGraphImageContext {
  params: Promise<{ slug: string }>;
}

const SIZE = {
  height: 630,
  width: 1200,
};

export const revalidate = 3600;

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  const { articleList } = await getPublishedArticleList({
    pageSize: Number.POSITIVE_INFINITY,
  });

  return articleList
    .filter(({ thumbnailImageUrl }) => thumbnailImageUrl === undefined)
    .map(({ slug }) => ({
      slug,
    }));
}

const assetListPromise = Promise.all([
  readFile(join(process.cwd(), 'node_modules/pretendard/dist/public/static/Pretendard-Bold.otf')),
  readFile(join(process.cwd(), 'node_modules/pretendard/dist/public/static/Pretendard-Medium.otf')),
  readFile(join(process.cwd(), 'public/svgs/img-jeonghwan-avatar.svg')),
]);

export async function GET(_request: Request, { params }: ArticleOpenGraphImageContext) {
  const [{ slug }, { articleList }, [boldFont, mediumFont, avatarSvg]] = await Promise.all([
    params,
    getPublishedArticleList({
      pageSize: Number.POSITIVE_INFINITY,
    }),
    assetListPromise,
  ]);

  const article = articleList.find((candidate) => candidate.slug === slug);

  if (article === undefined) {
    return new Response(null, {
      status: 404,
    });
  }

  return new ImageResponse(
    <div
      style={{
        alignItems: 'center',
        background: '#ffffff',
        display: 'flex',
        height: '100%',
        justifyContent: 'space-between',
        padding: '0 96px',
        width: '100%',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          width: 640,
        }}
      >
        <div
          style={{
            color: '#191f28',
            fontSize: 60,
            fontWeight: 700,
            letterSpacing: '-0.02em',
            lineClamp: 3,
            lineHeight: 1.3,
            wordBreak: 'keep-all',
          }}
        >
          {article.title}
        </div>
        <div
          style={{
            background: '#3182f6',
            borderRadius: 3,
            height: 6,
            marginTop: 40,
            width: 72,
          }}
        />
        <div
          style={{
            color: '#6b7684',
            fontSize: 30,
            fontWeight: 500,
            marginTop: 32,
          }}
        >
          {BLOG.title}
        </div>
      </div>
      <img
        src={`data:image/svg+xml;base64,${avatarSvg.toString('base64')}`}
        alt=""
        width={320}
        height={320}
      />
    </div>,
    {
      ...SIZE,
      fonts: [
        {
          data: boldFont,
          name: 'Pretendard',
          style: 'normal',
          weight: 700,
        },
        {
          data: mediumFont,
          name: 'Pretendard',
          style: 'normal',
          weight: 500,
        },
      ],
    },
  );
}
