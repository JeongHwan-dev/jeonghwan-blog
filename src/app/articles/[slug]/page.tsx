import { notFound } from 'next/navigation';
import { preconnect } from 'react-dom';

import {
  ArticleThumbnail,
  GiscusComments,
  renderArticleMDX,
  TableOfContents,
} from '@/domains/article/components';
import { getArticleBySlug, getPublishedArticleList } from '@/domains/article/services';
import { ProfileCard } from '@/domains/author/components';
import { AuthorAvatar } from '@/shared/components';
import { PROFILE, SITE_URL } from '@/shared/constants';
import { formatDate, getReadingMinutes } from '@/shared/utils';

import type { Metadata } from 'next';

interface ArticleDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ArticleDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { article } = await getArticleBySlug(slug);

  if (article === null) {
    return {
      description: '페이지 주소가 정확한지 확인해 주세요',
      title: '페이지를 찾지 못했어요',
    };
  }

  const { date, description, tagList, thumbnailImageUrl, title } = article;
  const url = `/articles/${slug}`;

  return {
    alternates: {
      canonical: url,
      types: {
        'application/rss+xml': '/feed.xml',
      },
    },
    authors: [
      {
        name: PROFILE.koreanName,
      },
    ],
    description,
    keywords: tagList,
    openGraph: {
      authors: PROFILE.koreanName,
      description,
      images: [
        thumbnailImageUrl === undefined
          ? {
              alt: title,
              height: 630,
              url: `${url}/og`,
              width: 1200,
            }
          : {
              alt: title,
              height: 675,
              url: thumbnailImageUrl,
              width: 1200,
            },
      ],
      publishedTime: date,
      tags: tagList,
      title,
      type: 'article',
      url,
    },
    publisher: PROFILE.koreanName,
    title,
    twitter: {
      card: 'summary_large_image',
      images: [thumbnailImageUrl ?? `${url}/og`],
    },
  };
}

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  const { articleList } = await getPublishedArticleList({
    pageSize: 100,
  });

  return articleList.map(({ slug }) => ({
    slug,
  }));
}

export const revalidate = 3600;

export default async function ArticleDetailPage({ params }: ArticleDetailPageProps) {
  const { slug } = await params;
  const { article, markdown } = await getArticleBySlug(slug);

  if (article === null) {
    notFound();
  }

  preconnect('https://cdn.jsdelivr.net', {
    crossOrigin: 'anonymous',
  });

  const { content, toc } = await renderArticleMDX(markdown);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    author: {
      '@type': 'Person',
      name: PROFILE.koreanName,
      url: PROFILE.linkedInUrl,
    },
    datePublished: article.date,
    description: article.description,
    headline: article.title,
    image: article.thumbnailImageUrl,
    url: new URL(`/articles/${slug}`, SITE_URL).href,
  };

  return (
    <div className="tossface">
      <div className="max-w-article mx-auto w-full">
        <article>
          <script
            type="application/ld+json"
            // react-doctor-disable-next-line react-doctor/unsafe-json-in-html
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(jsonLd).replaceAll('<', '\\u003c'),
            }}
          />
          {article.thumbnailImageUrl && (
            <ArticleThumbnail
              src={article.thumbnailImageUrl}
              alt={article.title}
              priority
              sizes="(max-width: 768px) 100vw, 720px"
              className="mb-8 rounded-xl"
            />
          )}
          <div className="mb-10 flex flex-col gap-5">
            <h1 className="text-4xl leading-tight font-bold tracking-tight break-keep md:text-5xl">
              {article.title}
            </h1>
            <div className="text-muted-foreground flex items-center gap-2 text-sm">
              <AuthorAvatar size="sm" aria-hidden="true" className="bg-muted rounded-full" />
              <span className="text-foreground font-medium">{PROFILE.koreanName}</span>
              <time dateTime={article.date}>{formatDate(article.date)}</time>
              <span aria-hidden="true">·</span>
              <span>{getReadingMinutes(markdown)}분</span>
            </div>
          </div>
          <div className="prose prose-headings:scroll-mt-[var(--header-height)] prose-headings:font-bold prose-headings:tracking-tight max-w-none">
            {content}
          </div>
        </article>

        <div className="my-16 border-y py-8">
          <ProfileCard />
        </div>
        <GiscusComments />
      </div>

      {toc !== undefined && <TableOfContents itemList={toc} />}
    </div>
  );
}
