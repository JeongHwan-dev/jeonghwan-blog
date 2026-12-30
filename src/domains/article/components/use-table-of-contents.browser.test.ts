import { afterEach, beforeEach, describe, expect, it } from 'vite-plus/test';
import { page } from 'vite-plus/test/browser/context';
import { renderHook } from 'vitest-browser-react';

import { useTableOfContents } from './use-table-of-contents';

import type { Toc } from '@stefanprobst/rehype-extract-toc';

const VIEWPORT_HEIGHT = 800;
const HEADING_HEIGHT = 30;
const SCROLL_MARGIN_TOP = 64;
const START_SCROLL_TOP = 1000;

const TOC: Toc = ['a', 'b', 'c', 'd'].map((id) => ({
  depth: 2,
  id,
  value: id.toUpperCase(),
}));

const addHeading = (id: string, viewportTop: number) => {
  const heading = document.createElement('h2');

  heading.id = id;

  Object.assign(heading.style, {
    height: `${HEADING_HEIGHT}px`,
    margin: '0',
    position: 'absolute',
    scrollMarginTop: `${SCROLL_MARGIN_TOP}px`,
    top: `${START_SCROLL_TOP + viewportTop}px`,
  });

  document.body.append(heading);
};

const waitForFrame = () =>
  new Promise<void>((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        resolve();
      });
    });
  });

const scrollByAndWait = async (top: number) => {
  window.scrollBy(0, top);
  await waitForFrame();
};

describe('useTableOfContents 활성 범위', () => {
  beforeEach(async () => {
    await page.viewport(1024, VIEWPORT_HEIGHT);
    document.body.style.height = '5000px';
    window.scrollTo(0, START_SCROLL_TOP);
  });

  afterEach(() => {
    document.body.innerHTML = '';
    document.body.style.height = '';
    window.scrollTo(0, 0);
  });

  it('화면 안에 보이는 제목들을 활성 범위로 잡아요', async () => {
    addHeading('a', -200);
    addHeading('b', 100);
    addHeading('c', 400);
    addHeading('d', 1200);

    const { result } = await renderHook(() => useTableOfContents(TOC));

    await expect
      .poll(() => result.current.activeRange)
      .toMatchObject({
        first: 1,
        last: 2,
      });
  });

  it('화면 안에 제목이 없으면 마지막으로 지나친 제목을 활성으로 잡아요', async () => {
    addHeading('a', -900);
    addHeading('b', -300);
    addHeading('c', 1500);
    addHeading('d', 2500);

    const { result } = await renderHook(() => useTableOfContents(TOC));

    await expect
      .poll(() => result.current.activeRange)
      .toMatchObject({
        first: 1,
        last: 1,
      });
  });

  it('scroll-margin만큼 가려진 제목은 지나친 것으로 봐요', async () => {
    addHeading('a', SCROLL_MARGIN_TOP - 1);
    addHeading('b', SCROLL_MARGIN_TOP + HEADING_HEIGHT);

    const { result } = await renderHook(() => useTableOfContents(TOC));

    await expect
      .poll(() => result.current.activeRange)
      .toMatchObject({
        first: 1,
        last: 1,
      });
  });

  it('위로 스크롤해서 범위가 올라가면 isMovingUp이 true예요', async () => {
    addHeading('a', -900);
    addHeading('b', -300);
    addHeading('c', 400);
    addHeading('d', 2500);

    const { result } = await renderHook(() => useTableOfContents(TOC));

    await expect
      .poll(() => result.current.activeRange)
      .toEqual({
        first: 2,
        isMovingUp: false,
        last: 2,
      });

    await scrollByAndWait(-500);

    await expect
      .poll(() => result.current.activeRange)
      .toEqual({
        first: 1,
        isMovingUp: true,
        last: 1,
      });
  });

  it('스크롤해도 범위가 그대로면 같은 값을 유지해요', async () => {
    addHeading('a', 200);

    const { result } = await renderHook(() => useTableOfContents(TOC));

    await expect.poll(() => result.current.activeRange).not.toBeNull();

    const { activeRange } = result.current;

    await scrollByAndWait(50);

    expect(window.scrollY).toBe(START_SCROLL_TOP + 50);
    expect(result.current.activeRange).toBe(activeRange);
  });

  it('첫 제목은 그대로고 마지막 제목만 화면을 벗어나도 위로 움직인 것으로 봐요', async () => {
    addHeading('a', 100);
    addHeading('b', 700);

    const { result } = await renderHook(() => useTableOfContents(TOC));

    await expect
      .poll(() => result.current.activeRange)
      .toMatchObject({
        first: 0,
        last: 1,
      });

    await scrollByAndWait(-100);

    await expect
      .poll(() => result.current.activeRange)
      .toEqual({
        first: 0,
        isMovingUp: true,
        last: 0,
      });
  });
});
