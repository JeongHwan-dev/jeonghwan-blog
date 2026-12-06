import type { MetadataRoute } from 'next';

import { getPublishedArticleList } from '@/domains/article/services';
import { TALK_LIST } from '@/domains/author/constants';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL as string;

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages = [
    {
      changeFrequency: 'daily',
      lastModified: new Date(),
      priority: 1,
      url: BASE_URL,
    },
    {
      changeFrequency: 'monthly',
      lastModified: new Date(),
      priority: 0.8,
      url: `${BASE_URL}/talks`,
    },
  ] as const;

  const { articleList } = await getPublishedArticleList({
    pageSize: 100,
  });

  const blogPosts = articleList.map(({ date, slug }) => ({
    changeFrequency: 'weekly' as const,
    lastModified: date === undefined ? new Date() : new Date(date),
    priority: 0.7,
    url: `${BASE_URL}/articles/${slug}`,
  }));

  const talkPages = TALK_LIST.map(({ date, slug }) => ({
    changeFrequency: 'monthly' as const,
    lastModified: new Date(date),
    priority: 0.6,
    url: `${BASE_URL}/talks/${slug}`,
  }));

  const tagNameList = [...new Set(articleList.flatMap(({ tagList }) => tagList ?? []))];

  const tagPages = tagNameList.map((name) => ({
    changeFrequency: 'weekly' as const,
    priority: 0.5,
    url: `${BASE_URL}/tags/${encodeURIComponent(name)}`,
  }));

  return [...staticPages, ...talkPages, ...tagPages, ...blogPosts];
}
