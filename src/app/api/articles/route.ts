import { NextResponse } from 'next/server';

import { getPublishedArticleList } from '@/domains/article/services';

import type { NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const tag = searchParams.get('tag') || undefined;
  const startCursor = searchParams.get('startCursor') || undefined;
  const pageSize = Number(searchParams.get('pageSize')) || undefined;
  const excludeFeatured = searchParams.get('excludeFeatured') === 'true';

  const response = await getPublishedArticleList({
    excludeFeatured,
    pageSize,
    startCursor,
    tag,
  });

  return NextResponse.json(response, {
    headers: {
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=3600',
    },
  });
}
