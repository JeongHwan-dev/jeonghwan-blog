import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import { isInRange, useTableOfContents } from './use-table-of-contents';

import type { Toc } from '@stefanprobst/rehype-extract-toc';

const TOC: Toc = [
  {
    children: [
      {
        children: [
          {
            depth: 4,
            id: 'c',
            value: 'C',
          },
        ],
        depth: 3,
        id: 'b',
        value: 'B',
      },
    ],
    depth: 2,
    id: 'a',
    value: 'A',
  },
  {
    depth: 2,
    id: 'd',
    value: 'D',
  },
];

const renderTableOfContents = (toc: Toc = TOC) => {
  const hook = renderHook(() => useTableOfContents(toc));

  act(() => {
    vi.runAllTimers();
  });

  return hook;
};

describe('isInRange', () => {
  const range = {
    first: 1,
    isMovingUp: false,
    last: 3,
  };

  it.each([1, 2, 3])('%i 은 범위 안이에요', (index) => {
    expect(isInRange(index, range)).toBe(true);
  });

  it.each([0, 4])('%i 은 범위 밖이에요', (index) => {
    expect(isInRange(index, range)).toBe(false);
  });

  it('범위가 없으면 항상 false예요', () => {
    expect(isInRange(0, null)).toBe(false);
  });
});

describe('useTableOfContents', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    window.innerHeight = 800;
  });

  afterEach(() => {
    vi.useRealTimers();
    document.body.innerHTML = '';
  });

  it('중첩된 목차를 깊이와 함께 문서 순서대로 펼쳐요', () => {
    const { result } = renderTableOfContents();

    expect(result.current.itemList).toEqual([
      {
        depth: 0,
        id: 'a',
        value: 'A',
      },
      {
        depth: 1,
        id: 'b',
        value: 'B',
      },
      {
        depth: 2,
        id: 'c',
        value: 'C',
      },
      {
        depth: 0,
        id: 'd',
        value: 'D',
      },
    ]);
  });

  it('id가 없는 제목은 빼고 그 하위 제목은 남겨요', () => {
    const { result } = renderTableOfContents([
      {
        children: [
          {
            depth: 3,
            id: 'child',
            value: '하위',
          },
        ],
        depth: 2,
        value: 'id 없음',
      },
    ]);

    expect(result.current.itemList).toEqual([
      {
        depth: 1,
        id: 'child',
        value: '하위',
      },
    ]);
  });

  it('제목이 문서에 없으면 활성 범위가 없어요', () => {
    const { result } = renderTableOfContents();

    expect(result.current.activeRange).toBeNull();
  });
});
