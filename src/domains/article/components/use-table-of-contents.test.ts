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

const addHeading = (id: string, top: number) => {
  const heading = document.createElement('h2');

  heading.id = id;
  heading.style.scrollMarginTop = '64px';

  heading.getBoundingClientRect = () =>
    ({
      bottom: top + 30,
      top,
    }) as DOMRect;

  document.body.append(heading);
};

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

  it('화면 안에 보이는 제목들을 활성 범위로 잡아요', () => {
    addHeading('a', -200);
    addHeading('b', 100);
    addHeading('c', 400);
    addHeading('d', 1200);

    const { result } = renderTableOfContents();

    expect(result.current.activeRange).toMatchObject({
      first: 1,
      last: 2,
    });
  });

  it('화면 안에 제목이 없으면 마지막으로 지나친 제목을 활성으로 잡아요', () => {
    addHeading('a', -900);
    addHeading('b', -300);
    addHeading('c', 1500);
    addHeading('d', 2500);

    const { result } = renderTableOfContents();

    expect(result.current.activeRange).toMatchObject({
      first: 1,
      last: 1,
    });
  });

  it('스크롤해서 범위가 위로 올라가면 isMovingUp이 true예요', () => {
    addHeading('a', -900);
    addHeading('b', -300);
    addHeading('c', 100);
    addHeading('d', 2500);

    const { result } = renderTableOfContents();

    expect(result.current.activeRange).toMatchObject({
      first: 2,
      isMovingUp: false,
      last: 2,
    });

    document.getElementById('b')!.getBoundingClientRect = () =>
      ({
        bottom: 130,
        top: 100,
      }) as DOMRect;

    document.getElementById('c')!.getBoundingClientRect = () =>
      ({
        bottom: 930,
        top: 900,
      }) as DOMRect;

    act(() => {
      window.dispatchEvent(new Event('scroll'));
      vi.runAllTimers();
    });

    expect(result.current.activeRange).toMatchObject({
      first: 1,
      isMovingUp: true,
      last: 1,
    });
  });

  it('스크롤해도 범위가 그대로면 같은 값을 유지해요', () => {
    addHeading('a', 100);

    const { result } = renderTableOfContents();
    const { activeRange } = result.current;

    act(() => {
      window.dispatchEvent(new Event('scroll'));
      vi.runAllTimers();
    });

    expect(activeRange).not.toBeNull();
    expect(result.current.activeRange).toBe(activeRange);
  });

  it('첫 제목은 그대로고 마지막 제목만 화면을 벗어나도 위로 움직인 것으로 봐요', () => {
    addHeading('a', 100);
    addHeading('b', 400);

    const { result } = renderTableOfContents();

    document.getElementById('b')!.getBoundingClientRect = () =>
      ({
        bottom: 930,
        top: 900,
      }) as DOMRect;

    act(() => {
      window.dispatchEvent(new Event('scroll'));
      vi.runAllTimers();
    });

    expect(result.current.activeRange).toEqual({
      first: 0,
      isMovingUp: true,
      last: 0,
    });
  });
});
