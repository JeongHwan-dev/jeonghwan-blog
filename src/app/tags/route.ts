import { permanentRedirect, redirect } from 'next/navigation';
import type { NextRequest } from 'next/server';

import { getArticleTagList } from '@/domains/article/services';

export async function GET(request: NextRequest) {
  const name = request.nextUrl.searchParams.get('tag');
  const tagList = await getArticleTagList();
  const tag = tagList.find((candidate) => candidate.name === name);

  if (tag === undefined) {
    redirect('/');
  }

  permanentRedirect(`/tags/${encodeURIComponent(tag.slug)}`);
}
