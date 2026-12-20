import { Suspense } from 'react';

import { act, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vite-plus/test';

import { TagFilterList } from './tag-filter-list';

import type { ArticleTagFilterItem } from '@/domains/article/services';

const TAG_FILTER_LIST: ArticleTagFilterItem[] = [
  {
    count: 5,
    id: 'all',
    name: '전체',
    slug: '',
  },
  {
    count: 3,
    id: 'React',
    name: 'React',
    slug: 'react',
  },
  {
    count: 2,
    id: 'Code Quality',
    name: 'Code Quality',
    slug: 'code-quality',
  },
  {
    count: 1,
    id: '회고',
    name: '회고',
    slug: '회고',
  },
];

const renderTagFilterList = async (selectedTag: string) => {
  const tagFilterList = Promise.resolve(TAG_FILTER_LIST);

  await act(async () => {
    render(
      <Suspense fallback={null}>
        <TagFilterList selectedTag={selectedTag} tagFilterList={tagFilterList} />
      </Suspense>,
    );
  });
};

describe('TagFilterList', () => {
  it('태그마다 이름과 글 개수를 담은 링크를 보여줘요', async () => {
    await renderTagFilterList('전체');

    expect(screen.getAllByRole('link')).toHaveLength(4);

    expect(
      screen.getByRole('link', {
        name: 'React 태그 글 보기 (3개)',
      }),
    ).toBeInTheDocument();
  });

  it('"전체"는 홈으로 연결해요', async () => {
    await renderTagFilterList('전체');

    expect(
      screen.getByRole('link', {
        name: /^전체 태그/,
      }),
    ).toHaveAttribute('href', '/');
  });

  it('태그는 /tags/<주소용 이름> 경로로 연결해요', async () => {
    await renderTagFilterList('전체');

    expect(
      screen.getByRole('link', {
        name: /^React 태그/,
      }),
    ).toHaveAttribute('href', '/tags/react');
  });

  it('공백은 하이픈으로 바꾸고 한글은 인코딩해서 연결해요', async () => {
    await renderTagFilterList('전체');

    expect(
      screen.getByRole('link', {
        name: /^Code Quality 태그/,
      }),
    ).toHaveAttribute('href', '/tags/code-quality');

    expect(
      screen.getByRole('link', {
        name: /^회고 태그/,
      }),
    ).toHaveAttribute('href', `/tags/${encodeURIComponent('회고')}`);
  });

  it('선택된 태그에만 aria-current를 붙여요', async () => {
    await renderTagFilterList('React');

    expect(
      screen.getByRole('link', {
        name: /^React 태그/,
      }),
    ).toHaveAttribute('aria-current', 'page');

    expect(
      screen.getByRole('link', {
        name: /^전체 태그/,
      }),
    ).not.toHaveAttribute('aria-current');
  });
});
