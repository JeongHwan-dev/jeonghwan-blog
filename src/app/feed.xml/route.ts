import { escape } from 'es-toolkit';

import { getPublishedArticleList } from '@/domains/article/services';
import { BLOG, SITE_URL } from '@/shared/constants';

export const revalidate = 3600;

export async function GET() {
  const { articleList } = await getPublishedArticleList({
    pageSize: Number.POSITIVE_INFINITY,
  });

  const itemList = articleList.map(({ date, description, slug, tagList = [], title }) => {
    const url = new URL(`/articles/${slug}`, SITE_URL).href;

    return [
      '<item>',
      `<title>${escape(title)}</title>`,
      `<link>${escape(url)}</link>`,
      `<guid isPermaLink="true">${escape(url)}</guid>`,
      date === undefined ? '' : `<pubDate>${new Date(date).toUTCString()}</pubDate>`,
      description ? `<description>${escape(description)}</description>` : '',
      ...tagList.map((tag) => `<category>${escape(tag)}</category>`),
      '</item>',
    ].join('');
  });

  const feedUrl = new URL('/feed.xml', SITE_URL).href;

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '<channel>',
    `<title>${escape(BLOG.title)}</title>`,
    `<link>${escape(SITE_URL)}</link>`,
    `<description>${escape(BLOG.description)}</description>`,
    '<language>ko</language>',
    `<atom:link href="${escape(feedUrl)}" rel="self" type="application/rss+xml"/>`,
    ...itemList,
    '</channel>',
    '</rss>',
  ].join('');

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
    },
  });
}
