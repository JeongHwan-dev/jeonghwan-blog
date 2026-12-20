import { permanentRedirect, redirect } from 'next/navigation';

import { getArticleTagList } from '@/domains/article/services';

import type { NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
  const name = request.nextUrl.searchParams.get('tag');
  const tagList = await getArticleTagList();
  const tag = tagList.find((candidate) => candidate.name === name);

  if (tag === undefined) {
    redirect('/');
  }

  permanentRedirect(`/tags/${encodeURIComponent(tag.slug)}`);
}
