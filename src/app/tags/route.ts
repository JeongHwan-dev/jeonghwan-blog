import { permanentRedirect, redirect } from 'next/navigation';
import type { NextRequest } from 'next/server';

import { getArticleTagFilterList } from '@/domains/article/services';

export async function GET(request: NextRequest) {
  const name = request.nextUrl.searchParams.get('tag');
  const tagFilterList = await getArticleTagFilterList();
  const tag = tagFilterList.find((candidate) => candidate.id !== 'all' && candidate.name === name);

  if (tag === undefined) {
    redirect('/');
  }

  permanentRedirect(`/tags/${encodeURIComponent(tag.slug)}`);
}
